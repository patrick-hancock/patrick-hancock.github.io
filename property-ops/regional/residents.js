document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

// every figure comes from the residents-data block the build writes from the view data (views/regional/wire_residents.py)
const RE_DATA = JSON.parse(document.getElementById("residents-data").textContent);
const RE_ROWS = RE_DATA.rows;  // largest decline first
const TOP8 = RE_DATA.topics.map(t => t[0]);  // the 8 most mentioned topics in the region
const REG_AVG = RE_DATA.meta.cur;
const LEAD = RE_DATA.meta.lead;  // the largest decline, shown first
let selRE = LEAD;
let reFilter = "all";

function hmClass(v) {
  if (v >= 25) return "hm4";
  if (v >= 18) return "hm3";
  if (v >= 12) return "hm2";
  if (v >= 6) return "hm1";
  return "hm0";
}

function renderShift() {
  const [minS, maxS] = RE_DATA.meta.axis;
  const pct = v => Math.max(0, Math.min(100, (v - minS) / (maxS - minS) * 100));
  document.getElementById("reShift").innerHTML = RE_ROWS.map(r => {
    const p1 = pct(r.prior), p2 = pct(r.cur);
    const bLo = pct(r.prior - r.band), bHi = pct(r.prior + r.band);
    const col = r.chg < 0 ? "var(--flag)" : "var(--ok)";
    return `<div class="shift-row ${r.id===selRE?'active':''}" data-id="${r.id}">
      <span>${r.name} ${r.out ? '<span class="tag '+(r.chg<0?'flag':'ok')+'" style="font-size:10px">Signal</span>' : ''}</span>
      <div class="shift-trk">
        <div class="shift-band" style="left:${bLo.toFixed(1)}%;width:${(bHi-bLo).toFixed(1)}%"></div>
        <div class="shift-stem" style="left:${Math.min(p1,p2).toFixed(1)}%;width:${Math.abs(p2-p1).toFixed(1)}%;background:${col}"></div>
        <div class="shift-dot-p" style="left:${p1.toFixed(1)}%" title="Prior: ${r.prior.toFixed(2)}"></div>
        <div class="shift-dot-c" style="left:${p2.toFixed(1)}%" title="Current: ${r.cur.toFixed(2)}"></div>
      </div>
      <span class="shift-val" style="color:${r.chg<0?'var(--flag-text)':'var(--ok)'}">${r.chg>=0?'+':'−'}${Math.abs(r.chg).toFixed(2)}</span>
    </div>`;
  }).join("");
  document.querySelectorAll("#reShift .shift-row").forEach(x => x.addEventListener("click", () => selectRE(x.dataset.id)));
}

function renderRESpot() {
  const r = RE_ROWS.find(x => x.id === selRE) || RE_ROWS[0];
  const p = v => ((v - 1) / 4 * 100).toFixed(1);
  const top3Html = r.top3.map(([t, s]) => `<span class="tag note" style="margin-right:6px">${t}: ${s.toFixed(1)}%</span>`).join("");
  const action = r.id === LEAD
    ? `Start here: largest sentiment drop (−${Math.abs(r.chg).toFixed(2)}, outside normal variation). Review repair turnaround, open work orders, and maintenance feedback with the site team.`
    : r.chg < 0
      ? "Sentiment slipped below prior year; audit top complaint topics above before attributing a single cause."
      : "Sentiment held steady or improved; share maintenance and communication practices with peers.";
  document.getElementById("reSpot").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px">
      <div><h3 style="margin:0;font:600 20px var(--serif)">${r.name}</h3><div style="font-size:12.5px;color:var(--ink-2)">${r.market} · ${r.reviews} reviews · ${r.neg_pct.toFixed(1)}% negative</div></div>
      <span class="tag ${r.out?(r.chg<0?'flag':'ok'):'note'}">${r.out?(r.chg<0?'Outside normal (−)':'Outside normal (+)'):'Within normal variation'}</span>
    </div>
    <div style="background:var(--paper-2);border-top:2px solid var(--ink);padding:10px 12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="font:600 26px var(--serif)">${r.cur.toFixed(2)} <span style="font-size:14px;font-weight:400;color:var(--ink-2)">out of 5</span></span>
        <span style="font-weight:600;color:${r.chg<0?'var(--flag-text)':'var(--ok)'}">${r.chg>=0?'+':'−'}${Math.abs(r.chg).toFixed(2)} vs. ${r.prior.toFixed(2)} prior (±${r.band.toFixed(2)} band)</span>
      </div>
      <div class="star-trk">
        <div class="ra" style="left:${p(REG_AVG)}%" title="Regional avg: ${REG_AVG}"></div>
        <div class="dp" style="left:${p(r.prior)}%" title="Prior: ${r.prior}"></div>
        <div class="dc" style="left:${p(r.cur)}%" title="Current: ${r.cur}"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-2)"><span>1.0</span><span>2.0</span><span>3.0</span><span>4.0</span><span>5.0</span></div>
    </div>
    <div style="margin-bottom:10px;font-size:12.5px"><b style="display:block;margin-bottom:4px">Top 3 resident topics:</b>${top3Html}</div>
    <div class="action-box"><b>Operational next step:</b> ${action}</div>`;
}

function renderREPills() {
  const defs = [
    ["all", `All ${RE_ROWS.length}`],
    ["dec", `Declining (${RE_ROWS.filter(r=>r.chg<0).length})`],
    ["out", `Beyond Typical Swings (${RE_ROWS.filter(r=>r.out).length})`],
  ];
  const host = document.getElementById("rePills");
  host.innerHTML = defs.map(([k,l]) => `<button type="button" class="pill" data-f="${k}" aria-pressed="${reFilter===k}">${l}</button>`).join("");
  host.querySelectorAll(".pill").forEach(b => b.addEventListener("click", () => { reFilter = b.dataset.f; renderREPills(); renderHM(); }));
}

function renderHM() {
  let rows = RE_ROWS;
  if (reFilter === "dec") rows = rows.filter(r => r.chg < 0);
  if (reFilter === "out") rows = rows.filter(r => r.out);
  document.getElementById("reStatus").textContent = `Showing ${rows.length} of ${RE_ROWS.length} communities`;
  document.getElementById("reHmBody").innerHTML = rows.map(r => `
    <tr class="${r.id===selRE?'active':''}" data-id="${r.id}">
      <td>${r.name}</td>
      ${TOP8.map(t => `<td class="${hmClass(r.shares[t])}">${r.shares[t].toFixed(0)}%</td>`).join("")}
      <td style="text-align:right;color:var(--ink-2)">${r.mentions}</td>
    </tr>`).join("");
  document.querySelectorAll("#reHmBody tr").forEach(tr => tr.addEventListener("click", () => selectRE(tr.dataset.id)));
}

function selectRE(id) {
  selRE = id;
  document.getElementById("rePick").value = id;
  renderShift(); renderRESpot(); renderHM();
}

const rePick = document.getElementById("rePick");
rePick.innerHTML = RE_ROWS.slice().sort((a,b) => a.name.localeCompare(b.name)).map(r => `<option value="${r.id}">${r.name} (${r.cur.toFixed(2)})</option>`).join("");
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && RE_ROWS.some(r => r.id === initProp)) selRE = initProp;
rePick.value = selRE;
rePick.addEventListener("change", () => selectRE(rePick.value));

renderREPills(); selectRE(selRE);
