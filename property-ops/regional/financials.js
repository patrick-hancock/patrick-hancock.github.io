document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

const D = JSON.parse(document.getElementById("fin-data").textContent);
const N = D.months.length; // months of ledger in fin-data
const M_CUR = N - 1;       // the report month (latest in the ledger)
const MINUS = "−";
const GROUPS = ["income", "payroll", "repairs", "contract_services", "utilities", "marketing", "administrative", "taxes_insurance"];
const EXP_GROUPS = GROUPS.slice(1);
const GNAME = {income:"Income", payroll:"Payroll", repairs:"Repairs & Turns", contract_services:"Contract Services", utilities:"Utilities", marketing:"Marketing", administrative:"Admin & Mgmt Fee", taxes_insurance:"Taxes & Insurance"};
const GSHORT = {income:"Income", payroll:"Payroll", repairs:"Repairs", contract_services:"Contracts", utilities:"Utilities", marketing:"Marketing", administrative:"Admin/Fee", taxes_insurance:"Tax/Ins"};
const BKN = [["cn","Common · Not billable","#26354C",1], ["cb","Common · Billable","#4F8A7B",0], ["un","Unit · Not billable","#7E5E22",3], ["ub","Unit · Billable","#6E747C",2]];
const TRN = {painting:"Painting", cleaning:"Cleaning", electrical:"Electrical", fire_life_safety:"Fire & Life Safety", landscaping:"Landscaping", pest_control:"Pest Control"};
const SHORT_TYPE = {"student":"student", "LIHTC affordable":"LIHTC", "senior 55+":"senior", "LIHTC senior":"LIHTC senior"};

const ACC = {}; D.accts.forEach(a => ACC[a.a] = a);
const PN = {}, UN = {}, PTYPE = {}, PMKT = {};
D.props.forEach(p => { PN[p.id] = p.name; UN[p.id] = p.units; PTYPE[p.id] = p.type; PMKT[p.id] = p.market; });
const ALL_IDS = D.props.map(p => p.id);
const NC = ALL_IDS.length; // number of communities, shown as "All NC communities"

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const sum = a => a.reduce((s,v)=>s+v, 0);
const mm = i => D.months[i].slice(5,7) + "/" + D.months[i].slice(2,4);
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const mon = i => MON[+D.months[i].slice(5,7) - 1];
const monY = i => mon(i) + " " + D.months[i].slice(0,4); // "Oct 2026"
const qLbl = () => D.months[M_CUR-2].slice(0,4) === D.months[M_CUR].slice(0,4) ? `${mon(M_CUR-2)}–${monY(M_CUR)}` : `${monY(M_CUR-2)}–${monY(M_CUR)}`;
const fmtK = v => { const a = Math.abs(v)/1000; const s = a < 10 ? a.toFixed(1) : Math.round(a).toLocaleString(); return (v < 0 && a >= 0.05 ? MINUS : "") + "$" + s + "K"; };
const fmtSK = v => (v >= 0 ? "+" : MINUS) + fmtK(Math.abs(v));
const fmtUsd = v => (v < 0 ? MINUS : "") + "$" + Math.round(Math.abs(v)).toLocaleString();
const fmtSP = (v, d=1) => (v >= 0 ? "+" : MINUS) + Math.abs(v).toFixed(d) + "%";
const fc = v => v >= 0 ? "fav" : "unf";

// State
const S = {
  cid: "ALL", p: "1m", tab: "perf",
  scoreSort: "noiVar", scoreAsc: true,
  glGrp: "income", glMode: "all",
  f3View: "gl", f3BkIso: null, f3Sort: "nb",
  f4Trade: "landscaping", f4View: "rank", f4Vendor: null, f4Proj: null
};

function getRange() {
  const len = {"1m": 1, "1q": 3, "1y": 12}[S.p];
  return [M_CUR - len + 1, M_CUR, len];
}
function scopeIds() { return S.cid === "ALL" ? ALL_IDS : [S.cid]; }
function scopeUnits() { return sum(scopeIds().map(id => UN[id])); }
function gVal(ids, acct, mIdx, isBud) {
  let s = 0;
  for (const id of ids) { const r = D.gl[id] && D.gl[id][acct]; if (r) s += r[(isBud ? N : 0) + mIdx]; }
  return s / 100;
}
function gSum(ids, keepFn, lo, hi, isBud) {
  let s = 0;
  for (const x of D.accts) {
    if (!keepFn(x.a)) continue;
    for (let i = lo; i <= hi; i++) s += gVal(ids, x.a, i, isBud);
  }
  return s;
}
function grpSum(ids, grp, lo, hi, isBud) { return gSum(ids, a => ACC[a].grp === grp, lo, hi, isBud); }
function noiAt(ids, mIdx, isBud) {
  let s = 0;
  for (const x of D.accts) { if (x.a < 9000) s += (x.a < 5000 ? 1 : -1) * gVal(ids, x.a, mIdx, isBud); }
  return s;
}
function noiRange(ids, lo, hi, isBud) { let s = 0; for (let i = lo; i <= hi; i++) s += noiAt(ids, i, isBud); return s; }
function favVar(acct, act, bud) { return acct < 5000 ? act - bud : bud - act; }
function bkAt(ids, mIdx, apbIdx) { let s = 0; for (const id of ids) s += D.apb[id][mIdx][apbIdx]; return s / 100; }

// Controls setup
const propSel = document.getElementById("finProp");
propSel.innerHTML = `<option value="ALL">All ${NC} communities</option>` +
  D.props.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(p => `<option value="${p.id}">${esc(p.name)} (${p.market})</option>`).join("");
propSel.addEventListener("change", () => { S.cid = propSel.value; renderAll(); });
document.getElementById("finReset").addEventListener("click", () => { S.cid = "ALL"; S.p = "1m"; propSel.value = "ALL"; syncPeriodPills(); renderAll(); });

function syncPeriodPills() {
  document.querySelectorAll("#finPeriodPills .pill").forEach(b => {
    const on = b.dataset.p === S.p;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}
document.querySelectorAll("#finPeriodPills .pill").forEach(b => {
  b.addEventListener("click", () => { S.p = b.dataset.p; syncPeriodPills(); renderAll(); });
});
document.querySelectorAll(".tab-btn").forEach(b => {
  b.addEventListener("click", () => {
    S.tab = b.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach(x => x.setAttribute("aria-selected", x === b ? "true" : "false"));
    document.querySelectorAll(".tab-panel").forEach(p => p.hidden = p.dataset.panel !== S.tab);
    renderTab();
  });
});

function renderStrip() {
  const [lo, hi, len] = getRange();
  const ids = scopeIds();
  const pLbl = {"1m": monY(M_CUR), "1q": qLbl(), "1y": "Last 12 Months"}[S.p];
  document.getElementById("finScopeTag").textContent = `${pLbl} · ${S.cid === "ALL" ? `All ${NC} Communities` : PN[S.cid]}`;
  document.getElementById("finReset").disabled = (S.cid === "ALL" && S.p === "1m");

  const noiA = noiRange(ids, lo, hi, 0), noiB = noiRange(ids, lo, hi, 1), noiLy = noiRange(ids, lo - 12, hi - 12, 0);
  const revA = grpSum(ids, "income", lo, hi, 0), revB = grpSum(ids, "income", lo, hi, 1);
  const gprA = gSum(ids, a => a === 4000, lo, hi, 0);
  const opA = gSum(ids, a => a >= 5000 && a < 9000, lo, hi, 0), opB = gSum(ids, a => a >= 5000 && a < 9000, lo, hi, 1);
  const marginA = revA ? (noiA / revA * 100) : 0;
  const marginB = revB ? (noiB / revB * 100) : 0;
  const flagsN = D.flags.filter(f => f[2] >= lo && f[2] <= hi && f[1] < 9000 && (S.cid === "ALL" || f[0] === S.cid)).length;

  document.getElementById("finStrip").innerHTML = `
    <div class="ed-k">
      <span class="ed-k-lbl">Net Operating Income (${pLbl})</span>
      <span class="ed-k-val ${fc(noiA - noiB)}">${fmtK(noiA)}</span>
      <span class="ed-k-sub"><b class="${fc(noiA - noiB)}">${fmtSK(noiA - noiB)}</b> vs. budget · ${fmtSK(noiA - noiLy)} vs. last year</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">NOI Margin</span>
      <span class="ed-k-val ${fc(marginA - marginB)}">${marginA.toFixed(1)}%</span>
      <span class="ed-k-sub">${(marginA - marginB >= 0 ? "+" : MINUS) + Math.abs(marginA - marginB).toFixed(1)} pts vs. ${marginB.toFixed(1)}% budget</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">Revenue vs. Budget</span>
      <span class="ed-k-val ${fc(revA - revB)}">${fmtK(revA)}</span>
      <span class="ed-k-sub"><b class="${fc(revA - revB)}">${fmtSK(revA - revB)}</b> vs. budget · ${(revA / (gprA || 1) * 100).toFixed(1)}% of potential rent</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">Operating Expenses vs. Budget</span>
      <span class="ed-k-val ${fc(opB - opA)}">${fmtK(opA)}</span>
      <span class="ed-k-sub"><b class="${fc(opB - opA)}">${fmtSK(opB - opA)}</b> ${opB - opA >= 0 ? "under" : "over"} budget · ${flagsN} flagged accounts</span>
    </div>
  `;
}

// ======================= TAB 1: PERFORMANCE & REVENUE =======================
function renderTab1() {
  const [lo, hi, len] = getRange();
  const ids = scopeIds();
  const ms12 = Array.from({length: 12}, (_, i) => M_CUR - 11 + i);

  // 1. 12-Month NOI Trend
  const a12 = ms12.map(m => noiAt(ids, m, 0));
  const b12 = ms12.map(m => noiAt(ids, m, 1));
  const l12 = ms12.map(m => noiAt(ids, m - 12, 0));
  let worstIdx = 0;
  for (let i = 1; i < 12; i++) if (a12[i] - b12[i] < a12[worstIdx] - b12[worstIdx]) worstIdx = i;
  const W = 540, H = 225, L = 58, R = 16, T = 20, B = 28;
  const allV = [...a12, ...b12, ...l12];
  const vmin = Math.min(...allV) * 0.94, vmax = Math.max(...allV) * 1.04;
  const X = i => L + (W - L - R) * i / 11;
  const Y = v => T + (H - T - B) * (1 - (v - vmin) / (vmax - vmin || 1));
  let svg = "";
  for (let t = 0; t <= 4; t++) {
    const v = vmin + (vmax - vmin) * t / 4;
    svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#C5CACE"/>`;
    svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:11px var(--font);fill:#46505C">${fmtK(v)}</text>`;
  }
  ms12.forEach((m, i) => { if (i % 2 === 1 || i === 11) svg += `<text x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="middle" style="font:10.5px var(--font);fill:#46505C">${mm(m)}</text>`; });
  const poly = (arr, col, dash, sw) => `<polyline fill="none" stroke="${col}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${arr.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`;
  svg += poly(l12, "#6E747C", "", 1.8) + poly(b12, "#46505C", "5 4", 1.8) + poly(a12, "#0F1D31", "", 2.5);
  const wx = X(worstIdx), wy = Y(a12[worstIdx]);
  svg += `<circle cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" r="4.5" fill="#A84323" stroke="#E3E6E8" stroke-width="1.5"/>`;
  const annX = worstIdx > 6 ? wx - 8 : wx + 8;
  const annAnchor = worstIdx > 6 ? "end" : "start";
  svg += `<text x="${annX.toFixed(1)}" y="${(wy - 9).toFixed(1)}" text-anchor="${annAnchor}" style="font:600 11.5px var(--font);fill:#963A1D">${mm(ms12[worstIdx])}: ${fmtSK(a12[worstIdx] - b12[worstIdx])} vs. budget</text>`;
  document.getElementById("f1Trend").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;

  // 2. NOI Variance Bridge (clean horizontal bridge bars so every label is crisp)
  const nb = noiRange(ids, lo, hi, 1), na = noiRange(ids, lo, hi, 0);
  const steps = [["Budgeted NOI", nb, "tot", null]];
  GROUPS.forEach(g => {
    const a = grpSum(ids, g, lo, hi, 0), b = grpSum(ids, g, lo, hi, 1);
    steps.push([GSHORT[g], g === "income" ? a - b : b - a, "d", g]);
  });
  steps.push(["Actual NOI", na, "tot", null]);
  document.getElementById("f1Bridge").innerHTML = drawWaterfall(steps, g => {
    if (!g) return;
    S.glGrp = g; S.tab = "gl";
    document.querySelectorAll(".tab-btn").forEach(x => x.setAttribute("aria-selected", x.dataset.tab === "gl" ? "true" : "false"));
    document.querySelectorAll(".tab-panel").forEach(p => p.hidden = p.dataset.panel !== "gl");
    renderTab();
  });

  // 3. Community NOI Scorecard
  const scoreRows = D.props.map(p => {
    const pid = [p.id];
    const noiA = noiRange(pid, lo, hi, 0), noiB = noiRange(pid, lo, hi, 1);
    const revA = grpSum(pid, "income", lo, hi, 0), revB = grpSum(pid, "income", lo, hi, 1);
    const cA = gSum(pid, a => a >= 5000 && a < 8500 && a !== 8010, lo, hi, 0);
    const cB = gSum(pid, a => a >= 5000 && a < 8500 && a !== 8010, lo, hi, 1);
    const past90 = D.led[p.id][M_CUR][3] / 100;
    const fl = D.flags.filter(f => f[0] === p.id && f[2] >= lo && f[2] <= hi && f[1] < 9000).length;
    return {
      id: p.id, name: p.name, market: p.market, units: p.units,
      noi: noiA, noiB, noiVar: noiA - noiB, noiPct: noiB ? (noiA - noiB) / Math.abs(noiB) * 100 : 0,
      revVar: revA - revB, ctrlVar: cB - cA, past90, flags: fl
    };
  });
  scoreRows.sort((a, b) => S.scoreSort === "name"
    ? (S.scoreAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name))
    : (S.scoreAsc ? a[S.scoreSort] - b[S.scoreSort] : b[S.scoreSort] - a[S.scoreSort]));

  document.getElementById("f1ScoreBody").innerHTML = scoreRows.map(r => `
    <tr class="${S.cid === r.id ? "active" : ""}">
      <td>
        <div class="comm-cell">
          <div><span class="comm-name">${esc(r.name)}</span><span class="sub">${esc(r.market)}</span></div>
          <button type="button" class="plus-btn ${r.flags > 0 || r.noiVar < -15000 ? "has-flag" : ""}" data-comm="${r.id}" title="Open community P&amp;L &amp; notes">+</button>
        </div>
      </td>
      <td class="num">${r.units}</td>
      <td class="num"><b>${fmtK(r.noi)}</b></td>
      <td class="num ${fc(r.noiVar)}"><b>${fmtSK(r.noiVar)}</b> <span class="sub">${fmtSP(r.noiPct)}</span></td>
      <td class="num ${fc(r.revVar)}">${fmtSK(r.revVar)}</td>
      <td class="num ${fc(r.ctrlVar)}">${fmtSK(r.ctrlVar)}</td>
      <td class="num ${r.past90 > 0 ? "unf" : ""}">${r.past90 > 0 ? `<b>${fmtK(r.past90)}</b>` : "<span style='color:var(--ink-2)'>$0</span>"}</td>
      <td class="num">${r.flags > 0 ? `<span class="tag flag">${r.flags}</span>` : `<span style="color:var(--ink-2)">0</span>`}</td>
    </tr>
  `).join("");
  document.querySelectorAll("#f1ScoreBody .plus-btn").forEach(b => b.addEventListener("click", () => openCommDrawer(b.dataset.comm)));

  // 4. Rent Bridge
  const incCodes = [4000, 4010, 4020, 4030, 4040, 4050, 4060, 4070, 4080];
  const br = {}; incCodes.forEach(a => br[a] = gSum(ids, x => x === a, lo, hi, 0));
  const otherInc = br[4050] + br[4060] + br[4070] + br[4080];
  const collected = sum(incCodes.map(a => br[a]));
  const rSteps = [
    ["Potential Rent", br[4000], "tot"],
    ["Loss to Lease", br[4010], "d"],
    ["Vacancy", br[4020], "d"],
    ["Concessions", br[4030], "d"],
    ["Bad Debt", br[4040], "d"],
    ["Other Income", otherInc, "d"],
    ["Collected", collected, "tot"]
  ];
  document.getElementById("f1RentBridge").innerHTML = drawWaterfall(rSteps);

  // 5. 12-Month Past-Due Aging
  const agCols = ["#D2D7DC", "#9AA3AE", "#6E747C", "#A84323"];
  const agVals = ms12.map(m => [0,1,2,3].map(k => sum(ids.map(id => D.led[id][m][k])) / 100));
  const mxAg = Math.max(...agVals.map(v => sum(v)), 1) * 1.12;
  const Ya = v => T + (H - T - B) * (1 - v / mxAg);
  const bw = (W - L - R) / 12;
  let asvg = "";
  for (let t = 0; t <= 4; t++) {
    const v = mxAg * t / 4;
    asvg += `<line x1="${L}" x2="${W-R}" y1="${Ya(v).toFixed(1)}" y2="${Ya(v).toFixed(1)}" stroke="#C5CACE"/>`;
    asvg += `<text x="${L-6}" y="${(Ya(v)+4).toFixed(1)}" text-anchor="end" style="font:11px var(--font);fill:#46505C">${fmtK(v)}</text>`;
  }
  ms12.forEach((m, i) => {
    const x = L + i * bw + 4, w = bw - 8;
    let acc = 0;
    agVals[i].forEach((v, k) => {
      asvg += `<rect x="${x.toFixed(1)}" y="${Ya(acc+v).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, Ya(acc)-Ya(acc+v)).toFixed(1)}" fill="${agCols[k]}"><title>${mm(m)}: ${fmtUsd(v)}</title></rect>`;
      acc += v;
    });
    if (i % 2 === 1 || i === 11) asvg += `<text x="${(x+w/2).toFixed(1)}" y="${H-8}" text-anchor="middle" style="font:10.5px var(--font);fill:#46505C">${mm(m)}</text>`;
  });
  document.getElementById("f1Aging").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${asvg}</svg>`;

  const over90Now = agVals[11][3], over90Start = agVals[0][3];
  const top90 = D.props.filter(p => ids.includes(p.id)).map(p => [p.name, D.led[p.id][M_CUR][3] / 100]).filter(x => x[1] > 0).sort((a,b)=>b[1]-a[1]);
  const top3 = sum(top90.slice(0,3).map(x => x[1]));
  // approved wording when the balance rose; the other two openings are proposed (2026-12-01) for scopes where it fell or held
  const lead = over90Now > over90Start ? "<b>90+ day delinquency surge:</b> Rose" : (over90Now < over90Start ? "<b>90+ day past due:</b> Fell" : "<b>90+ day past due:</b> Unchanged");
  document.getElementById("f1AgingNote").innerHTML = `${lead} from <b>${fmtK(over90Start)}</b> in ${monY(ms12[0])} to <b>${fmtK(over90Now)}</b> in ${monY(M_CUR)}` +
    (top90.length && top3 >= over90Now / 2 ? ` — concentrated in ${top90.slice(0,3).map(x=>`<b>${esc(x[0])}</b> (${fmtK(x[1])})`).join(", ")}.` : ".");
}

function drawWaterfall(steps, onClick) {
  const W = 560, H = 240, L = 56, R = 10, T = 24, B = 42;
  let cum = 0;
  const bars = steps.map(s => {
    if (s[2] === "tot") { const o = {lbl: s[0], lo: 0, hi: s[1], val: s[1], kind: "tot", key: s[3]}; cum = s[1]; return o; }
    const o = {lbl: s[0], lo: Math.min(cum, cum + s[1]), hi: Math.max(cum, cum + s[1]), val: s[1], kind: s[1] >= 0 ? "fav" : "unf", key: s[3]};
    cum += s[1]; return o;
  });
  const vals = bars.flatMap(b => [b.lo, b.hi]).filter(v => v !== 0);
  const rawMin = Math.min(...vals), rawMax = Math.max(...vals);
  const base = rawMin > 0 ? Math.floor(rawMin * 0.88 / 10000) * 10000 : Math.min(0, rawMin * 1.08);
  const top = rawMax * 1.06;
  const Y = v => T + (H - T - B) * (1 - (v - base) / (top - base || 1));
  const cw = (W - L - R) / bars.length, bw = cw * 0.62;
  let svg = "";
  for (let t = 0; t <= 4; t++) {
    const v = base + (top - base) * t / 4;
    svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#C5CACE"/>`;
    svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:10.5px var(--font);fill:#46505C">${fmtK(v)}</text>`;
  }
  bars.forEach((b, i) => {
    const x = L + i * cw + (cw - bw) / 2;
    const yTop = Y(b.hi), yBot = Y(b.kind === "tot" ? base : b.lo);
    const col = b.kind === "tot" ? "#26354C" : (b.kind === "fav" ? "#145C4A" : "#A84323");
    const txt = b.kind === "tot" ? fmtK(b.val) : fmtSK(b.val);
    const clickAttr = b.key ? `class="wf-click" data-wf="${b.key}" style="cursor:pointer"` : "";
    svg += `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, yBot - yTop).toFixed(1)}" fill="${col}" ${clickAttr}><title>${b.lbl}: ${txt}</title></rect>`;
    svg += `<text x="${(x+bw/2).toFixed(1)}" y="${(yTop - 5).toFixed(1)}" text-anchor="middle" style="font:600 10px var(--font);fill:${b.kind==="tot"?"#0F1D31":col}">${txt}</text>`;
    const words = b.lbl.split(" ");
    const l1 = words.length > 1 ? words[0] : b.lbl;
    const l2 = words.length > 1 ? words.slice(1).join(" ") : "";
    svg += `<text x="${(x+bw/2).toFixed(1)}" y="${H - B + 14}" text-anchor="middle" style="font:10px var(--font);fill:#46505C">${esc(l1)}</text>`;
    if (l2) svg += `<text x="${(x+bw/2).toFixed(1)}" y="${H - B + 26}" text-anchor="middle" style="font:10px var(--font);fill:#46505C">${esc(l2)}</text>`;
  });
  const wrap = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
  if (onClick) {
    setTimeout(() => {
      document.querySelectorAll("#f1Bridge .wf-click").forEach(el => el.addEventListener("click", () => onClick(el.dataset.wf)));
    }, 0);
  }
  return wrap;
}

document.querySelectorAll("#f1ScoreTbl thead th[data-sort]").forEach(th => {
  th.querySelector("button").addEventListener("click", () => {
    const k = th.dataset.sort;
    if (S.scoreSort === k) S.scoreAsc = !S.scoreAsc; else { S.scoreSort = k; S.scoreAsc = (k === "name" || k === "noiVar"); }
    document.querySelectorAll("#f1ScoreTbl thead th[data-sort]").forEach(t => t.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", S.scoreAsc ? "ascending" : "descending");
    renderTab1();
  });
});

// ======================= TAB 2: ACCOUNT VARIANCE & OUTLIERS =======================
document.querySelectorAll("#f2ModePills .pill").forEach(b => {
  b.addEventListener("click", () => {
    S.glMode = b.dataset.m;
    document.querySelectorAll("#f2ModePills .pill").forEach(x => { x.classList.toggle("active", x===b); x.setAttribute("aria-pressed", x===b?"true":"false"); });
    renderTab2();
  });
});

function sparkSvg(vals) {
  const w = 54, h = 15, lo = Math.min(...vals), hi = Math.max(...vals), sp = (hi - lo) || 1;
  const pts = vals.map((v, i) => `${(2 + (w-4)*i/(vals.length-1)).toFixed(1)},${(h-2 - (h-4)*(v-lo)/sp).toFixed(1)}`).join(" ");
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="vertical-align:middle"><polyline fill="none" stroke="#46505C" stroke-width="1.3" points="${pts}"/></svg>`;
}

function renderTab2() {
  const [lo, hi, len] = getRange();
  const ids = scopeIds();
  const ms12 = Array.from({length: 12}, (_, i) => M_CUR - 11 + i);

  const gRows = GROUPS.map(g => {
    const a = grpSum(ids, g, lo, hi, 0), b = grpSum(ids, g, lo, hi, 1);
    const v = g === "income" ? a - b : b - a;
    return {g, name: GNAME[g], a, b, v};
  });
  const maxV = Math.max(...gRows.map(r => Math.abs(r.v)), 1);
  document.getElementById("f2GrpBody").innerHTML = gRows.map(r => {
    const pctW = Math.min(48, Math.abs(r.v) / maxV * 48).toFixed(1);
    const barStyle = r.v >= 0 ? `left:50%;width:${pctW}%;background:#145C4A` : `right:50%;width:${pctW}%;background:#A84323`;
    return `<tr class="${S.glGrp === r.g ? "active" : ""}" data-grp="${r.g}" style="cursor:pointer">
      <td><b>${esc(r.name)}</b></td>
      <td class="num">${fmtK(r.a)}</td>
      <td class="num" style="color:var(--ink-2)">${fmtK(r.b)}</td>
      <td class="num ${fc(r.v)}"><b>${fmtSK(r.v)}</b></td>
      <td><div class="vbar-wrap"><div class="vbar-mid"></div><div class="vbar-fill" style="${barStyle}"></div></div></td>
    </tr>`;
  }).join("");
  document.querySelectorAll("#f2GrpBody tr").forEach(tr => tr.addEventListener("click", () => { S.glGrp = tr.dataset.grp; renderTab2(); }));

  // Account detail
  const accts = D.accts.filter(x => x.grp === S.glGrp).map(x => {
    const a = gSum(ids, c => c === x.a, lo, hi, 0), b = gSum(ids, c => c === x.a, lo, hi, 1);
    const v = favVar(x.a, a, b);
    const pct = Math.abs(b) >= 1000 ? v / Math.abs(b) * 100 : null;
    const fl = D.flags.filter(f => f[1] === x.a && f[2] >= lo && f[2] <= hi && (S.cid === "ALL" || f[0] === S.cid));
    const sp = ms12.map(m => gVal(ids, x.a, m, 0));
    return {a: x.a, name: x.name, act: a, bud: b, v, pct, flags: fl.length, sp};
  }).filter(r => (r.act || r.bud) && (S.glMode === "all" || r.flags > 0));

  document.getElementById("f2DetTitle").textContent = `${GNAME[S.glGrp]} — Account Detail`;
  document.getElementById("f2DetBody").innerHTML = accts.length ? accts.map(r => `
    <tr data-acct="${r.a}" style="cursor:pointer">
      <td><span style="color:var(--ink-2);margin-right:4px">${r.a}</span><b>${esc(r.name)}</b></td>
      <td class="num">${fmtK(r.act)}</td>
      <td class="num" style="color:var(--ink-2)">${fmtK(r.bud)}</td>
      <td class="num ${fc(r.v)}"><b>${fmtSK(r.v)}</b></td>
      <td class="num ${fc(r.v)}">${r.pct !== null ? fmtSP(r.pct) : "n/m"}</td>
      <td>${sparkSvg(r.sp)}</td>
      <td class="num">${r.flags ? `<span class="tag flag">${r.flags}</span>` : `<span style="color:var(--ink-2)">—</span>`}</td>
    </tr>
  `).join("") : `<tr><td colspan="7" style="text-align:center;color:var(--ink-2);padding:16px">No flagged accounts in ${GNAME[S.glGrp]} for this period.</td></tr>`;
  document.querySelectorAll("#f2DetBody tr[data-acct]").forEach(tr => tr.addEventListener("click", () => openAcctDrawer(+tr.dataset.acct)));

  // Controllable Outliers (strictly 5000..8499 excluding 8010)
  const ctrlAccts = D.accts.filter(x => x.a >= 5000 && x.a < 8500 && x.a !== 8010);
  const totUnitsAll = sum(D.props.map(p => p.units));
  const flCpu = 5000 * len / 12;
  const cpuHits = [];
  ctrlAccts.forEach(x => {
    const port = gSum(ALL_IDS, a => a === x.a, lo, hi, 0);
    const puPort = port / totUnitsAll;
    if (!puPort) return;
    D.props.forEach(p => {
      if (S.cid !== "ALL" && p.id !== S.cid) return;
      const val = gSum([p.id], a => a === x.a, lo, hi, 0);
      const idx = (val / p.units) / puPort * 100;
      const over = val - puPort * p.units;
      if (idx > 120 && over >= flCpu) cpuHits.push({cid: p.id, name: p.name, a: x.a, aname: x.name, idx, over});
    });
  });
  cpuHits.sort((a,b) => b.over - a.over);
  document.getElementById("f2OutCpu").innerHTML = cpuHits.slice(0, 8).map(h => `
    <tr style="cursor:pointer" data-acct="${h.a}" data-cid="${h.cid}">
      <td><b>${esc(h.name)}</b> · ${h.a} ${esc(h.aname)}</td>
      <td class="num unf"><b>${Math.round(h.idx)}</b></td>
      <td class="num unf"><b>${MINUS}${fmtK(h.over)}</b></td>
    </tr>
  `).join("") || `<tr><td colspan="3" style="color:var(--ink-2);padding:12px">No controllable cost-per-unit outliers in this scope.</td></tr>`;

  const yoyHits = [];
  ctrlAccts.forEach(x => {
    ms12.forEach(m => {
      const cur = gVal(ids, x.a, m, 0), ly = gVal(ids, x.a, m - 12, 0);
      if (ly < 500) return;
      const pct = (cur - ly) / ly * 100, diff = cur - ly;
      if (pct > 20 && diff >= 2500) yoyHits.push({a: x.a, aname: x.name, m, cur, diff, pct});
    });
  });
  yoyHits.sort((a,b) => b.diff - a.diff);
  document.getElementById("f2OutYoy").innerHTML = yoyHits.slice(0, 8).map(h => `
    <tr style="cursor:pointer" data-acct="${h.a}">
      <td><b>${h.a} ${esc(h.aname)}</b> <span style="color:var(--ink-2)">(${mm(h.m)})</span></td>
      <td class="num">${fmtK(h.cur)}</td>
      <td class="num unf"><b>+${fmtK(h.diff)}</b> (${fmtSP(h.pct, 0)})</td>
    </tr>
  `).join("") || `<tr><td colspan="3" style="color:var(--ink-2);padding:12px">No controllable jumps over 20% and $2.5K in this scope.</td></tr>`;

  document.querySelectorAll("#f2OutCpu tr[data-acct], #f2OutYoy tr[data-acct]").forEach(tr => {
    tr.addEventListener("click", () => openAcctDrawer(+tr.dataset.acct, tr.dataset.cid || null));
  });
}

// ======================= TAB 3: OPERATING SPEND & RECOVERY =======================
document.querySelectorAll("#f3Toggle .pill").forEach(b => {
  b.addEventListener("click", () => {
    S.f3View = b.dataset.v; S.f3BkIso = null;
    document.querySelectorAll("#f3Toggle .pill").forEach(x => { x.classList.toggle("active", x===b); x.setAttribute("aria-pressed", x===b?"true":"false"); });
    document.getElementById("f3SortWrap").style.display = S.f3View === "bk" ? "flex" : "none";
    renderTab3();
  });
});
document.querySelectorAll("#f3SortPills .pill").forEach(b => {
  b.addEventListener("click", () => {
    S.f3Sort = b.dataset.s;
    document.querySelectorAll("#f3SortPills .pill").forEach(x => { x.classList.toggle("active", x===b); x.setAttribute("aria-pressed", x===b?"true":"false"); });
    renderTab3();
  });
});

function renderTab3() {
  const [lo, hi, len] = getRange();
  const ids = scopeIds();
  const ms12 = Array.from({length: 12}, (_, i) => M_CUR - 11 + i);

  if (S.f3View === "gl") {
    // LEFT: Horizontal Bullet Chart (Actual vs Budget tick per GL expense group)
    document.getElementById("f3LeftTitle").textContent = "Operating Spend vs. Budget (Bullet Chart)";
    document.getElementById("f3LeftMeta").textContent = "Vertical tick = budget · Teal = under · Rust = over";
    document.getElementById("f3LeftLeg").innerHTML = `<ul class="legend-row"><li><span class="sw" style="background:#145C4A"></span>Under budget (favorable)</li><li><span class="sw" style="background:#A84323"></span>Over budget (unfavorable)</li><li><span class="sw" style="background:#46505C"></span>Within ±2%</li><li><span class="sw" style="background:#0F1D31;width:3px;height:13px"></span>Budget target</li></ul>`;
    const rows = EXP_GROUPS.map(g => {
      const a = grpSum(ids, g, lo, hi, 0), b = grpSum(ids, g, lo, hi, 1);
      return {g, name: GNAME[g], a, b, v: b - a, pct: b ? (b - a)/b*100 : 0};
    }).sort((a,b) => b.a - a.a);
    const mx = Math.max(...rows.flatMap(r => [r.a, r.b]), 1) * 1.08;
    const W = 540, rowH = 34, L = 128, R = 148, H = rows.length * rowH + 16;
    const X = v => L + (W - L - R) * v / mx;
    let svg = "";
    rows.forEach((r, i) => {
      const y = 8 + i * rowH;
      const col = Math.abs(r.pct) <= 2 ? "#46505C" : (r.v >= 0 ? "#145C4A" : "#A84323");
      svg += `<text x="${L-8}" y="${y+16}" text-anchor="end" style="font:600 11.5px var(--font);fill:#0F1D31">${esc(r.name)}</text>`;
      svg += `<rect x="${L}" y="${y+4}" width="${W-L-R}" height="18" fill="#D2D7DC" rx="2"/>`;
      svg += `<rect x="${L}" y="${y+7}" width="${Math.max(2, X(r.a)-L).toFixed(1)}" height="12" fill="${col}" rx="1"><title>${r.name}: Actual ${fmtK(r.a)} vs Budget ${fmtK(r.b)} (${fmtSK(r.v)})</title></rect>`;
      svg += `<line x1="${X(r.b).toFixed(1)}" x2="${X(r.b).toFixed(1)}" y1="${y+2}" y2="${y+24}" stroke="#0F1D31" stroke-width="2.5"/>`;
      svg += `<text x="${W-R+8}" y="${y+16}" style="font:600 11.5px var(--font);fill:#0F1D31">${fmtK(r.a)}</text>`;
      svg += `<text x="${W-6}" y="${y+16}" text-anchor="end" style="font:600 11.5px var(--font);fill:${col}">${fmtSK(r.v)}</text>`;
    });
    document.getElementById("f3LeftChart").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
    document.getElementById("f3LeftCap").textContent = "Sorted largest expense category first. Vertical charcoal tick marks budget on each row.";

    // RIGHT: All 14 Communities Controllable Spend / Unit Stacked by Category
    document.getElementById("f3RightTitle").textContent = `Controllable Spend Mix by Community (All ${NC})`;
    document.getElementById("f3RightMeta").textContent = "Dollars per unit · Dashed line = portfolio average";
    const segs = [
      ["payroll", "Payroll", "#26354C"],
      ["repairs", "Repairs & Turns", "#7E5E22"],
      ["utilities", "Utilities", "#4F8A7B"],
      ["contract_services", "Contracts", "#8E6E53"],
      ["other", "Mkt & Admin", "#B0A48E"]
    ];
    document.getElementById("f3RightLeg").innerHTML = `<ul class="legend-row">${segs.map(s=>`<li><span class="sw" style="background:${s[2]}"></span>${s[1]}</li>`).join("")}</ul>`;
    const cRows = D.props.map(p => {
      const pid = [p.id];
      const vals = [
        grpSum(pid, "payroll", lo, hi, 0) / p.units,
        grpSum(pid, "repairs", lo, hi, 0) / p.units,
        grpSum(pid, "utilities", lo, hi, 0) / p.units,
        grpSum(pid, "contract_services", lo, hi, 0) / p.units,
        (grpSum(pid, "marketing", lo, hi, 0) + gSum(pid, a => ACC[a].grp === "administrative" && a !== 8010, lo, hi, 0)) / p.units
      ];
      return {id: p.id, name: p.name, vals, tot: sum(vals)};
    }).sort((a,b) => b.tot - a.tot);
    const portTot = sum(cRows.map(r => r.tot * UN[r.id])) / sum(D.props.map(p => p.units));
    const mxC = Math.max(...cRows.map(r => r.tot), portTot) * 1.1;
    const Wc = 540, rH = 22, Lc = 136, Rc = 54, Hc = cRows.length * rH + 22;
    const Xc = v => Lc + (Wc - Lc - Rc) * v / mxC;
    let csvg = "";
    cRows.forEach((r, i) => {
      const y = 4 + i * rH;
      let acc = 0;
      csvg += `<text x="${Lc-8}" y="${y+14}" text-anchor="end" style="font:${S.cid===r.id?"700":"500"} 11px var(--font);fill:#0F1D31">${esc(r.name)}</text>`;
      r.vals.forEach((v, k) => {
        csvg += `<rect x="${Xc(acc).toFixed(1)}" y="${y+4}" width="${Math.max(0, Xc(acc+v)-Xc(acc)).toFixed(1)}" height="12" fill="${segs[k][2]}"><title>${r.name} · ${segs[k][1]}: ${fmtUsd(v)}/unit</title></rect>`;
        acc += v;
      });
      csvg += `<text x="${(Xc(acc)+5).toFixed(1)}" y="${y+14}" style="font:600 11px var(--font);fill:#0F1D31">${fmtUsd(acc)}</text>`;
    });
    csvg += `<line x1="${Xc(portTot).toFixed(1)}" x2="${Xc(portTot).toFixed(1)}" y1="0" y2="${Hc-18}" stroke="#0F1D31" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    csvg += `<text x="${(Xc(portTot)+4).toFixed(1)}" y="${Hc-4}" style="font:600 10.5px var(--font);fill:#0F1D31">Avg ${fmtUsd(portTot)}/unit</text>`;
    document.getElementById("f3RightChart").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${Wc} ${Hc}">${csvg}</svg>`;
  } else {
    // BUCKET MODE: LEFT = 12-Month Stacked Columns + Dashed Budget Line (4 Ledger-safe tones)
    document.getElementById("f3LeftTitle").textContent = "Bucket Spend vs. Monthly Budget (12 Months)";
    document.getElementById("f3LeftMeta").textContent = "Accounts 6010–7040 · Click a bucket pill to isolate";
    document.getElementById("f3LeftLeg").innerHTML = `<div class="pills" style="margin-bottom:8px">` +
      BKN.map(b => `<button type="button" class="leg-btn ${S.f3BkIso === b[0] ? "active" : ""}" data-bk="${b[0]}"><span class="sw" style="background:${b[2]}"></span>${b[1]}</button>`).join("") +
      `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink-2);margin-left:4px"><span class="sw" style="background:#0F1D31;height:2px;border-top:2px dashed #0F1D31"></span>Monthly Budget</span></div>`;
    document.querySelectorAll("#f3LeftLeg .leg-btn").forEach(b => b.addEventListener("click", () => { S.f3BkIso = S.f3BkIso === b.dataset.bk ? null : b.dataset.bk; renderTab3(); }));

    const bud12 = ms12.map(m => gSum(ids, a => a >= 6000 && a < 7100, m, m, 1));
    const bk12 = ms12.map(m => BKN.map(b => bkAt(ids, m, b[3])));
    const tot12 = bk12.map(arr => sum(arr));
    const mx = Math.max(...tot12, ...bud12, 1) * 1.12;
    const W = 540, H = 225, L = 54, R = 10, T = 14, B = 28;
    const Y = v => T + (H - T - B) * (1 - v / mx);
    const bw = (W - L - R) / 12;
    let svg = "";
    for (let t = 0; t <= 4; t++) {
      const v = mx * t / 4;
      svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#C5CACE"/>`;
      svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:10.5px var(--font);fill:#46505C">${fmtK(v)}</text>`;
    }
    ms12.forEach((m, i) => {
      const x = L + i * bw + 4, w = bw - 8;
      let acc = 0;
      BKN.forEach((b, k) => {
        const v = bk12[i][k];
        const op = S.f3BkIso && S.f3BkIso !== b[0] ? 0.16 : 1;
        svg += `<rect x="${x.toFixed(1)}" y="${Y(acc+v).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, Y(acc)-Y(acc+v)).toFixed(1)}" fill="${b[2]}" opacity="${op}"><title>${mm(m)} · ${b[1]}: ${fmtK(v)}</title></rect>`;
        acc += v;
      });
      if (i % 2 === 1 || i === 11) svg += `<text x="${(x+w/2).toFixed(1)}" y="${H-8}" text-anchor="middle" style="font:10.5px var(--font);fill:#46505C">${mm(m)}</text>`;
    });
    const bPts = bud12.map((v, i) => `${(L + i*bw + bw/2).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
    svg += `<polyline fill="none" stroke="#0F1D31" stroke-width="2" stroke-dasharray="5 3" points="${bPts}"/>`;
    document.getElementById("f3LeftChart").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
    const tAct = sum(tot12), tBud = sum(bud12);
    document.getElementById("f3LeftCap").textContent = `Last 12 months: ${fmtK(tAct)} actual against ${fmtK(tBud)} budget (${fmtSK(tBud - tAct)}).`;

    // RIGHT: 100% Horizontal Stacked Bar Chart of ALL 14 Communities
    document.getElementById("f3RightTitle").textContent = `Bucket Mix by Community (All ${NC})`;
    document.getElementById("f3RightMeta").textContent = "100% share of accounts 6010–7040 · Right margin shows $ / unit";
    document.getElementById("f3RightLeg").innerHTML = `<ul class="legend-row">${BKN.map(b=>`<li><span class="sw" style="background:${b[2]}"></span>${b[1]}</li>`).join("")}</ul>`;
    const mRows = D.props.map(p => {
      const vals = BKN.map(b => { let s = 0; for (let i = lo; i <= hi; i++) s += bkAt([p.id], i, b[3]); return s; });
      const tot = sum(vals) || 1;
      const nbShare = (vals[0] + vals[2]) / tot;
      return {id: p.id, name: p.name, vals, tot, pu: tot / p.units, nbShare};
    });
    mRows.sort((a,b) => S.f3Sort === "nb" ? b.nbShare - a.nbShare : b.pu - a.pu);
    const Wc = 540, rH = 22, Lc = 136, Rc = 54, Hc = mRows.length * rH + 10;
    const barW = Wc - Lc - Rc;
    let csvg = "";
    mRows.forEach((r, i) => {
      const y = 4 + i * rH;
      let cx = Lc;
      csvg += `<text x="${Lc-8}" y="${y+14}" text-anchor="end" style="font:${S.cid===r.id?"700":"500"} 11px var(--font);fill:#0F1D31">${esc(r.name)}</text>`;
      r.vals.forEach((v, k) => {
        const pct = v / r.tot * 100, w = barW * v / r.tot;
        const op = S.f3BkIso && S.f3BkIso !== BKN[k][0] ? 0.16 : 1;
        csvg += `<rect x="${cx.toFixed(1)}" y="${y+3}" width="${w.toFixed(1)}" height="14" fill="${BKN[k][2]}" opacity="${op}"><title>${r.name} · ${BKN[k][1]}: ${pct.toFixed(0)}% (${fmtK(v)})</title></rect>`;
        if (pct >= 12) csvg += `<text x="${(cx+w/2).toFixed(1)}" y="${y+13.5}" text-anchor="middle" style="font:600 9.5px var(--font);fill:#E3E6E8" opacity="${op}">${pct.toFixed(0)}%</text>`;
        cx += w;
      });
      csvg += `<text x="${Wc - Rc + 6}" y="${y+14}" style="font:600 10.5px var(--font);fill:#46505C">${fmtUsd(r.pu)}</text>`;
    });
    document.getElementById("f3RightChart").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${Wc} ${Hc}">${csvg}</svg>`;
  }

  // Row 2A: Utility Recovery (all 14)
  let tRec = 0, tCost = 0;
  const uRows = D.props.map(p => {
    const rec = gSum([p.id], a => a === 4050, lo, hi, 0);
    const cost = gSum([p.id], a => a === 7010 || a === 7020 || a === 7040, lo, hi, 0);
    tRec += rec; tCost += cost;
    return {id: p.id, name: p.name, tag: SHORT_TYPE[p.type] || "", rate: cost ? rec / cost * 100 : 0, rec, cost};
  }).sort((a,b) => b.rate - a.rate);
  const portUtil = tCost ? tRec / tCost * 100 : 0;
  const Wu = 540, rH = 21, Lu = 174, Ru = 48, Hu = uRows.length * rH + 22;
  const mxU = Math.max(...uRows.map(r => r.rate), portUtil, 100) * 1.05;
  const Xu = v => Lu + (Wu - Lu - Ru) * v / mxU;
  let usvg = "";
  uRows.forEach((r, i) => {
    const y = 4 + i * rH;
    const col = r.rate >= portUtil ? "#145C4A" : "#A84323";
    usvg += `<text x="${Lu-8}" y="${y+13}" text-anchor="end" style="font:11px var(--font);fill:#0F1D31">${esc(r.name)}${r.tag ? ` · ${r.tag}` : ""}</text>`;
    usvg += `<rect x="${Lu}" y="${y+4}" width="${Math.max(1, Xu(r.rate)-Lu).toFixed(1)}" height="11" fill="${col}" rx="1"><title>${r.name}: ${fmtUsd(r.rec)} recovered of ${fmtUsd(r.cost)}</title></rect>`;
    usvg += `<text x="${(Xu(r.rate)+5).toFixed(1)}" y="${y+13}" style="font:600 11px var(--font);fill:${col}">${r.rate.toFixed(0)}%</text>`;
  });
  usvg += `<line x1="${Xu(portUtil).toFixed(1)}" x2="${Xu(portUtil).toFixed(1)}" y1="0" y2="${Hu-18}" stroke="#0F1D31" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  usvg += `<text x="${(Xu(portUtil)+4).toFixed(1)}" y="${Hu-4}" style="font:600 10.5px var(--font);fill:#0F1D31">Portfolio ${portUtil.toFixed(0)}%</text>`;
  document.getElementById("f3Util").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${Wu} ${Hu}">${usvg}</svg>`;

  // Row 2B: Cost of a Move-Out (FIXED — real vacancy + turn + marketing + vacant utilities!)
  let tm = 0, tn = 0, tv = 0, tmk = 0;
  const moRows = [];
  D.props.forEach(p => {
    let mv = 0, nw = 0;
    for (let i = lo; i <= hi; i++) { mv += D.mov[p.id][i][0]; nw += D.mov[p.id][i][1]; }
    const vac = -gSum([p.id], a => a === 4020, lo, hi, 0);
    const turn = gSum([p.id], a => a === 6200, lo, hi, 0);
    const mkt = gSum([p.id], a => a === 7500, lo, hi, 0);
    const vu = gSum([p.id], a => a === 7030, lo, hi, 0);
    tm += mv; tn += nw; tv += vac + turn + vu; tmk += mkt;
    if (!mv || !nw) return;
    const parts = [vac/mv, turn/mv, mkt/nw, vu/mv];
    moRows.push({id: p.id, name: p.name, parts, tot: sum(parts)});
  });
  moRows.sort((a,b) => b.tot - a.tot);
  const portMo = (tm && tn) ? (tv / tm + tmk / tn) : 0;
  const moCols = ["#A84323", "#7E5E22", "#26354C", "#4F8A7B"];
  const moNames = ["Vacancy loss", "Turn cost", "Marketing / new lease", "Vacant utilities"];
  if (!moRows.length) {
    document.getElementById("f3Moveout").innerHTML = `<p class="status-txt">No move-outs recorded in this period.</p>`;
  } else {
    const Wm = 540, Lm = 136, Rm = 58, Hm = moRows.length * 21 + 22;
    const mxM = Math.max(...moRows.map(r => r.tot), portMo) * 1.08;
    const Xm = v => Lm + (Wm - Lm - Rm) * v / mxM;
    let msvg = "";
    moRows.forEach((r, i) => {
      const y = 4 + i * 21;
      let acc = 0;
      msvg += `<text x="${Lm-8}" y="${y+13}" text-anchor="end" style="font:11px var(--font);fill:#0F1D31">${esc(r.name)}</text>`;
      r.parts.forEach((v, k) => {
        msvg += `<rect x="${Xm(acc).toFixed(1)}" y="${y+4}" width="${Math.max(0, Xm(acc+v)-Xm(acc)).toFixed(1)}" height="11" fill="${moCols[k]}"><title>${r.name} · ${moNames[k]}: ${fmtUsd(v)}</title></rect>`;
        acc += v;
      });
      msvg += `<text x="${(Xm(acc)+5).toFixed(1)}" y="${y+13}" style="font:600 11px var(--font);fill:#0F1D31">${fmtUsd(acc)}</text>`;
    });
    msvg += `<line x1="${Xm(portMo).toFixed(1)}" x2="${Xm(portMo).toFixed(1)}" y1="0" y2="${Hm-18}" stroke="#0F1D31" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    msvg += `<text x="${(Xm(portMo)+4).toFixed(1)}" y="${Hm-4}" style="font:600 10.5px var(--font);fill:#0F1D31">Portfolio ${fmtUsd(portMo)} / move-out</text>`;
    document.getElementById("f3Moveout").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${Wm} ${Hm}">${msvg}</svg>`;
  }

  // Row 2C: Move-Out Damage Chargebacks
  function chgSum(a, b) {
    let n = 0, billed = 0, coll = 0, wo = 0;
    ids.forEach(id => { for (let i = a; i <= b; i++) { const r = D.led[id][i]; n += r[5]; billed += r[6]/100; coll += r[7]/100; wo += r[8]/100; } });
    return {n, billed, coll, wo};
  }
  const cPer = chgSum(lo, hi), c36 = chgSum(0, N - 1);
  const splitRow = (lbl, o) => {
    if (!o.billed) return `<p class="status-txt">${lbl}: No move-out damage billed.</p>`;
    const cp = o.coll / o.billed * 100, wp = o.wo / o.billed * 100;
    return `<div style="display:grid;grid-template-columns:10.5em minmax(0,1fr);align-items:center;gap:12px;margin:8px 0">
      <span style="font-size:12.5px;font-weight:600">${lbl}<span class="sub">${o.n} statements</span></span>
      <div style="display:flex;height:24px;border-radius:2px;overflow:hidden;font:600 11.5px var(--font);color:#E3E6E8">
        <div style="width:${cp.toFixed(1)}%;background:#145C4A;display:flex;align-items:center;padding-left:8px;white-space:nowrap">+ ${fmtUsd(o.coll)} collected (${cp.toFixed(0)}%)</div>
        <div style="width:${wp.toFixed(1)}%;background:#A84323;display:flex;align-items:center;justify-content:flex-end;padding-right:8px;white-space:nowrap">${MINUS} ${fmtUsd(o.wo)} written off (${wp.toFixed(0)}%)</div>
      </div>
    </div>`;
  };
  document.getElementById("f3Chg").innerHTML = splitRow("Selected Period", cPer) + splitRow(N % 12 ? `${N}-Month Baseline` : `${N / 12}-Year Baseline`, c36);
}

// ======================= TAB 4: VENDORS & CAPITAL PROJECTS =======================
document.querySelectorAll("#f4ViewPills .pill").forEach(b => {
  b.addEventListener("click", () => {
    S.f4View = b.dataset.v;
    document.querySelectorAll("#f4ViewPills .pill").forEach(x => { x.classList.toggle("active", x===b); x.setAttribute("aria-pressed", x===b?"true":"false"); });
    renderTab4();
  });
});

function renderTab4() {
  const [lo, hi, len] = getRange();
  const trades = D.ven.trades;
  const mat = {}, vends = {};
  trades.forEach(t => { mat[t] = {}; vends[t] = {}; });
  D.ven.rows.forEach(r => {
    if (r[2] < lo || r[2] > hi) return;
    const v = D.ven.vendors[r[0]], tr = v[2], pid = r[1];
    mat[tr][pid] = mat[tr][pid] || {s: 0, n: 0};
    mat[tr][pid].s += r[3]/100; mat[tr][pid].n += r[4];
    vends[tr][v[0]] = vends[tr][v[0]] || {id: v[0], name: v[1], s: 0, n: 0, cids: new Set()};
    vends[tr][v[0]].s += r[3]/100; vends[tr][v[0]].n += r[4]; vends[tr][v[0]].cids.add(pid);
  });
  const portPu = {};
  trades.forEach(t => {
    let s = 0, u = 0;
    Object.keys(mat[t]).forEach(pid => { s += mat[t][pid].s; u += UN[pid]; });
    portPu[t] = u ? s / u : 0;
    Object.keys(mat[t]).forEach(pid => { mat[t][pid].pu = mat[t][pid].s / UN[pid]; mat[t][pid].idx = portPu[t] ? mat[t][pid].pu / portPu[t] * 100 : 100; });
  });

  const flV = 2500 * len / 12;
  const overs = [];
  D.props.forEach(p => trades.forEach(t => {
    const x = mat[t][p.id]; if (!x) return;
    const d = x.s - portPu[t] * p.units;
    if (x.idx > 120 && d >= flV) overs.push({pid: p.id, name: p.name, tr: t, idx: x.idx, d});
  }));
  overs.sort((a,b) => b.d - a.d);
  document.getElementById("f4TopOver").innerHTML = overs.length
    ? `<b>Top vendor cost overruns:</b> ` + overs.slice(0,4).map(o => `${esc(o.name)} ${TRN[o.tr]} (<b>${Math.round(o.idx)}</b>, ${MINUS}${fmtK(o.d)})`).join(" · ")
    : `<b>No vendor trade overruns</b> past the 20% and ${fmtUsd(flV)} band in this period.`;

  // Active vendor highlight set
  let hiCids = new Set();
  if (S.f4Vendor) {
    trades.forEach(t => { if (vends[t][S.f4Vendor]) hiCids = vends[t][S.f4Vendor].cids; });
  }

  let mhtml = `<table class="mx"><thead><tr><th>Community</th>` +
    trades.map(t => `<th style="cursor:pointer;${S.f4Trade===t?"color:#0F1D31;text-decoration:underline":""}" data-tr="${t}">${TRN[t].split(" ")[0]}</th>`).join("") +
    `</tr></thead><tbody>`;
  D.props.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(p => {
    mhtml += `<tr class="${hiCids.has(p.id) ? "vhi" : ""}"><td><b>${esc(p.name)}</b></td>`;
    trades.forEach(t => {
      const x = mat[t][p.id];
      if (!x) { mhtml += `<td class="xm">–</td>`; return; }
      const d = x.s - portPu[t] * p.units;
      const cls = (x.idx > 120 && d >= flV) ? "xo" : ((x.idx < 80 && -d >= flV) ? "xb" : "xm");
      mhtml += `<td class="${cls}" data-tr="${t}" title="${p.name} · ${TRN[t]}: ${fmtUsd(x.pu)}/unit (index ${Math.round(x.idx)})">${Math.round(x.idx)}</td>`;
    });
    mhtml += `</tr>`;
  });
  mhtml += `</tbody></table>`;
  document.getElementById("f4Matrix").innerHTML = mhtml;
  document.querySelectorAll("#f4Matrix [data-tr]").forEach(el => el.addEventListener("click", () => { S.f4Trade = el.dataset.tr; renderTab4(); }));

  // Trade pills
  document.getElementById("f4TradePills").innerHTML = trades.map(t => `<button type="button" class="pill ${S.f4Trade===t?"active":""}" data-tr="${t}">${TRN[t]}</button>`).join("");
  document.querySelectorAll("#f4TradePills .pill").forEach(b => b.addEventListener("click", () => { S.f4Trade = b.dataset.tr; S.f4Vendor = null; renderTab4(); }));

  if (S.f4View === "rank") {
    const vList = Object.values(vends[S.f4Trade]).sort((a,b) => b.s - a.s);
    const totT = sum(vList.map(v => v.s)) || 1;
    document.getElementById("f4TradeBody").innerHTML = `<p class="status-txt" style="margin-bottom:8px">Click a vendor to highlight the communities it serves in the matrix.</p>
      <table class="bt"><thead><tr><th>Vendor</th><th class="num">Spend</th><th class="num">Share</th><th class="num">Communities</th></tr></thead><tbody>` +
      vList.map(v => `<tr class="${S.f4Vendor===v.id?"active":""}" data-vid="${v.id}" style="cursor:pointer">
        <td><b>${esc(v.name)}</b></td>
        <td class="num">${fmtK(v.s)}</td>
        <td class="num">${(v.s/totT*100).toFixed(0)}%</td>
        <td class="num">${v.cids.size}</td>
      </tr>`).join("") + `</tbody></table>`;
    document.querySelectorAll("#f4TradeBody tr[data-vid]").forEach(tr => tr.addEventListener("click", () => { S.f4Vendor = S.f4Vendor === tr.dataset.vid ? null : tr.dataset.vid; renderTab4(); }));
  } else {
    const rows = Object.keys(mat[S.f4Trade]).map(pid => ({id: pid, name: PN[pid], pu: mat[S.f4Trade][pid].pu, idx: mat[S.f4Trade][pid].idx})).sort((a,b)=>b.pu-a.pu);
    const mxP = Math.max(...rows.map(r=>r.pu), portPu[S.f4Trade], 1) * 1.1;
    const W = 500, L = 136, R = 52, H = rows.length * 21 + 22;
    const X = v => L + (W - L - R) * v / mxP;
    let svg = "";
    rows.forEach((r, i) => {
      const y = 4 + i * 21;
      const col = r.idx > 105 ? "#A84323" : (r.idx < 95 ? "#145C4A" : "#6E747C");
      svg += `<text x="${L-8}" y="${y+13}" text-anchor="end" style="font:11px var(--font);fill:#0F1D31">${esc(r.name)}</text>`;
      svg += `<rect x="${L}" y="${y+4}" width="${Math.max(1, X(r.pu)-L).toFixed(1)}" height="11" fill="${col}" rx="1"/>`;
      svg += `<text x="${(X(r.pu)+5).toFixed(1)}" y="${y+13}" style="font:600 11px var(--font);fill:${col}">${fmtUsd(r.pu)}</text>`;
    });
    svg += `<line x1="${X(portPu[S.f4Trade]).toFixed(1)}" x2="${X(portPu[S.f4Trade]).toFixed(1)}" y1="0" y2="${H-18}" stroke="#0F1D31" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    svg += `<text x="${(X(portPu[S.f4Trade])+4).toFixed(1)}" y="${H-4}" style="font:600 10.5px var(--font);fill:#0F1D31">Avg ${fmtUsd(portPu[S.f4Trade])}/unit</text>`;
    document.getElementById("f4TradeBody").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
  }

  // Section B: CapEx
  const ms12 = Array.from({length: 12}, (_, i) => M_CUR - 11 + i);
  const ps = D.cx.proj.map((p, i) => ({i, id: "P"+i, cid: p[0], name: p[1], s: p[2], e: p[3], b: p[4]/100, a: p[5]/100}))
    .filter(p => S.cid === "ALL" || p.cid === S.cid);
  const drawsIn = (pi, a, b) => { let da = 0, db = 0; D.cx.draws.forEach(d => { if (d[0] === pi && d[1] >= a && d[1] <= b) { da += d[2]/100; db += d[3]/100; } }); return [da, db]; };
  let ca = [], cb = [], sa = 0, sb = 0;
  ms12.forEach(m => { ps.forEach(p => { const [da, db] = drawsIn(p.i, m, m); sa += da; sb += db; }); ca.push(sa); cb.push(sb); });
  if (!ca[11] && !cb[11]) {
    document.getElementById("f4CxCum").innerHTML = `<p class="status-txt">No CapEx draws or plan in the last 12 months for this selection.</p>`;
  } else {
    const W = 520, H = 210, L = 54, R = 16, T = 16, B = 28;
    const mx = Math.max(...ca, ...cb, 1) * 1.1;
    const X = i => L + (W - L - R) * i / 11;
    const Y = v => T + (H - T - B) * (1 - v / mx);
    let svg = "";
    for (let t = 0; t <= 4; t++) {
      const v = mx * t / 4;
      svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#C5CACE"/>`;
      svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:10.5px var(--font);fill:#46505C">${fmtK(v)}</text>`;
    }
    ms12.forEach((m, i) => { if (i % 2 === 1 || i === 11) svg += `<text x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="middle" style="font:10.5px var(--font);fill:#46505C">${mm(m)}</text>`; });
    svg += `<polyline fill="none" stroke="#46505C" stroke-width="1.8" stroke-dasharray="5 4" points="${cb.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`;
    svg += `<polyline fill="none" stroke="#0F1D31" stroke-width="2.4" points="${ca.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`;
    document.getElementById("f4CxCum").innerHTML = `<ul class="legend-row"><li><span class="sw" style="background:#0F1D31;height:3px"></span>Actual (${fmtK(ca[11])})</li><li><span class="sw" style="background:#46505C;height:2px;border-top:2px dashed #46505C"></span>Plan (${fmtK(cb[11])})</li></ul><svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
  }

  const actProj = ps.filter(p => drawsIn(p.i, lo, hi)[0] > 0).sort((a,b) => b.b - a.b);
  if (!actProj.length) {
    // approved sentence when the 1 Year view has projects for this selection; otherwise the first sentence only (proposed 2026-12-01)
    const yr = ps.filter(p => drawsIn(p.i, M_CUR - 11, M_CUR)[0] > 0);
    const done = yr.length && yr.every(p => p.e <= D.months[M_CUR] + "-31");
    const yrs = `${D.months[M_CUR - 11].slice(0,4)}–${D.months[M_CUR].slice(2,4)}`;
    document.getElementById("f4CxProj").innerHTML = `<p class="status-txt">No CapEx projects drew funds in this period.` +
      (S.p !== "1y" && yr.length ? ` Switch Period to <b>1 Year</b> to view ${done ? "completed " : ""}${yrs} projects.` : "") + `</p>`;
    document.getElementById("f4CxDraws").innerHTML = "";
  } else {
    const W = 520, L = 195, R = 68, rH = 24, H = actProj.length * rH + 16;
    const mx = Math.max(...actProj.flatMap(p => [p.a, p.b]), 1) * 1.06;
    const X = v => L + (W - L - R) * v / mx;
    let svg = "";
    actProj.forEach((p, i) => {
      const y = 6 + i * rH, fv = p.b - p.a, col = fv >= 0 ? "#145C4A" : "#A84323";
      svg += `<g class="cx-row" data-pid="${p.id}" style="cursor:pointer">`;
      svg += `<text x="${L-8}" y="${y+14}" text-anchor="end" style="font:11px var(--font);fill:#0F1D31">${esc(p.name.slice(0,22))} · ${p.cid.replace("-0","-")}</text>`;
      svg += `<rect x="${L}" y="${y+3}" width="${Math.max(1, X(p.b)-L).toFixed(1)}" height="15" fill="none" stroke="#46505C" stroke-width="1.2"/>`;
      svg += `<rect x="${L}" y="${y+6}" width="${Math.max(1, X(p.a)-L).toFixed(1)}" height="9" fill="${col}"/>`;
      svg += `<text x="${(Math.max(X(p.a), X(p.b))+6).toFixed(1)}" y="${y+14}" style="font:600 11px var(--font);fill:${col}">${fmtSK(fv)}</text></g>`;
    });
    document.getElementById("f4CxProj").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
    document.querySelectorAll("#f4CxProj .cx-row").forEach(g => g.addEventListener("click", () => { S.f4Proj = S.f4Proj === g.dataset.pid ? null : g.dataset.pid; renderTab4(); }));
    const sp = actProj.find(p => p.id === S.f4Proj);
    if (sp) {
      const dr = D.cx.draws.filter(d => d[0] === sp.i);
      document.getElementById("f4CxDraws").innerHTML = `<div class="action-box"><b>${esc(sp.name)} (${PN[sp.cid]})</b> · ${sp.s} to ${sp.e}<br>` +
        dr.map(d => `${mm(d[1])}: Actual <b>${fmtK(d[2]/100)}</b> vs Plan ${fmtK(d[3]/100)}`).join(" · ") + `</div>`;
    } else {
      document.getElementById("f4CxDraws").innerHTML = "";
    }
  }
}

// ======================= SLIDE-OUT DRAWERS =======================
const drawer = document.getElementById("finDrawer"), backdrop = document.getElementById("finBackdrop");
function showDrawer(title, sub, html) {
  document.getElementById("finDrTitle").textContent = title;
  document.getElementById("finDrSub").textContent = sub;
  document.getElementById("finDrBody").innerHTML = html;
  drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); backdrop.classList.add("open");
}
function closeDrawer() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); backdrop.classList.remove("open"); }
document.getElementById("finDrClose").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

function openCommDrawer(cid) {
  const [lo, hi] = getRange();
  const pid = [cid];
  const noiA = noiRange(pid, lo, hi, 0), noiB = noiRange(pid, lo, hi, 1);
  const revA = grpSum(pid, "income", lo, hi, 0), revB = grpSum(pid, "income", lo, hi, 1);
  const opA = gSum(pid, a => a >= 5000 && a < 9000, lo, hi, 0), opB = gSum(pid, a => a >= 5000 && a < 9000, lo, hi, 1);
  const fls = D.flags.filter(f => f[0] === cid && f[2] >= lo && f[2] <= hi && f[1] < 9000);
  const notesHtml = fls.length ? fls.map(f => {
    const clean = f[4].replace(/^Synthetic note:\s*/i, "");
    return `<div class="note-card ${f[3] > 0 ? "fav" : ""}"><b>${f[1]} ${esc(ACC[f[1]].name)}</b> (${mm(f[2])})<br>${esc(clean)}</div>`;
  }).join("") : `<p class="status-txt">No flagged accounts for ${esc(PN[cid])} in this period.</p>`;

  showDrawer(PN[cid], `${PMKT[cid]} · ${UN[cid]} units · ${PTYPE[cid]}`, `
    <dl class="dl-grid">
      <div><dt>NOI Actual</dt><dd>${fmtK(noiA)}</dd></div>
      <div><dt>NOI vs. Budget</dt><dd class="${fc(noiA-noiB)}">${fmtSK(noiA-noiB)}</dd></div>
      <div><dt>Revenue Var</dt><dd class="${fc(revA-revB)}">${fmtSK(revA-revB)}</dd></div>
      <div><dt>OpEx Actual</dt><dd>${fmtK(opA)}</dd></div>
      <div><dt>OpEx vs. Budget</dt><dd class="${fc(opB-opA)}">${fmtSK(opB-opA)}</dd></div>
      <div><dt>90+ Day Past Due</dt><dd class="${D.led[cid][M_CUR][3]>0?"unf":""}">${fmtK(D.led[cid][M_CUR][3]/100)}</dd></div>
    </dl>
    <div style="margin-bottom:14px"><button type="button" class="pill active" onclick="S.cid='${cid}';propSel.value='${cid}';closeDrawer();renderAll();">Filter entire Financials page to ${esc(PN[cid])}</button></div>
    <h3 style="font:600 15px var(--serif);margin:12px 0 8px">Flagged Account Variance Notes (${fls.length})</h3>
    ${notesHtml}
  `);
}

function openAcctDrawer(acct, focusCid) {
  const [lo, hi] = getRange();
  const ids = focusCid ? [focusCid] : scopeIds();
  const ms12 = Array.from({length: 12}, (_, i) => M_CUR - 11 + i);
  const a12 = ms12.map(m => gVal(ids, acct, m, 0));
  const b12 = ms12.map(m => gVal(ids, acct, m, 1));
  const W = 480, H = 175, L = 52, R = 12, T = 14, B = 24;
  const allV = [...a12, ...b12];
  const mn = Math.min(...allV) * 0.9, mx = Math.max(...allV) * 1.1 || 1;
  const X = i => L + (W - L - R) * i / 11;
  const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn || 1));
  let svg = "";
  for (let t = 0; t <= 3; t++) {
    const v = mn + (mx - mn) * t / 3;
    svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#C5CACE"/>`;
    svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:10px var(--font);fill:#46505C">${fmtK(v)}</text>`;
  }
  ms12.forEach((m, i) => { if (i % 2 === 1 || i === 11) svg += `<text x="${X(i).toFixed(1)}" y="${H-6}" text-anchor="middle" style="font:10px var(--font);fill:#46505C">${mm(m)}</text>`; });
  svg += `<polyline fill="none" stroke="#46505C" stroke-width="1.6" stroke-dasharray="4 3" points="${b12.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`;
  svg += `<polyline fill="none" stroke="#0F1D31" stroke-width="2.2" points="${a12.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`;

  const fls = D.flags.filter(f => f[1] === acct && f[2] >= lo && f[2] <= hi && (focusCid ? f[0] === focusCid : (S.cid === "ALL" || f[0] === S.cid)));
  const invs = [];
  fls.forEach(f => {
    const iv = D.inv[`${f[0]}|${acct}|${f[2]}`];
    if (iv && iv.top) iv.top.forEach(r => invs.push({comm: PN[f[0]], inv: r[0], dt: r[1], ven: r[2], amt: r[4]/100}));
  });

  showDrawer(`${acct} ${ACC[acct].name}`, `${focusCid ? PN[focusCid] : (S.cid === "ALL" ? `All ${NC} communities` : PN[S.cid])} · 12-Month Actual vs. Budget`, `
    <ul class="legend-row"><li><span class="sw" style="background:#0F1D31;height:3px"></span>Actual</li><li><span class="sw" style="background:#46505C;height:2px;border-top:2px dashed #46505C"></span>Budget</li></ul>
    <svg class="ch-svg" viewBox="0 0 ${W} ${H}">${svg}</svg>
    <h3 style="font:600 15px var(--serif);margin:14px 0 8px">Variance Notes (${fls.length})</h3>
    ${fls.length ? fls.map(f => `<div class="note-card ${f[3]>0?"fav":""}"><b>${esc(PN[f[0]])}</b> (${mm(f[2])})<br>${esc(f[4].replace(/^Synthetic note:\s*/i,""))}</div>`).join("") : `<p class="status-txt">No variance notes logged for this period.</p>`}
    ${invs.length ? `<h3 style="font:600 15px var(--serif);margin:14px 0 8px">Supporting Vendor Invoices</h3><table class="bt"><thead><tr><th>Invoice</th><th>Community</th><th>Vendor</th><th class="num">Amount</th></tr></thead><tbody>` +
      invs.map(r => `<tr><td class="num">${esc(r.inv)}</td><td>${esc(r.comm)}</td><td>${esc(r.ven)}</td><td class="num"><b>${fmtUsd(r.amt)}</b></td></tr>`).join("") + `</tbody></table>` : ""}
  `);
}

function renderTab() {
  if (S.tab === "perf") renderTab1();
  else if (S.tab === "gl") renderTab2();
  else if (S.tab === "spend") renderTab3();
  else if (S.tab === "ven") renderTab4();
}
function renderAll() { renderStrip(); renderTab(); }
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && ALL_IDS.includes(initProp)) {
  S.cid = initProp;
  propSel.value = initProp;
}
renderAll();
