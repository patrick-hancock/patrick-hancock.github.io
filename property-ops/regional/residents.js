document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

const RE_ROWS = [{"id": "WAY-02", "name": "Dovetail Court", "market": "Waynesboro", "cur": 3.0, "prior": 3.64, "chg": -0.64, "reviews": 21, "neg": 6, "neg_pct": 28.6, "band": 0.63, "out": true, "mentions": 72, "shares": {"topic_maintenance": 22.2, "topic_noise": 19.4, "topic_management": 9.7, "topic_parking": 8.3, "topic_pests": 4.2, "topic_amenities": 1.4, "topic_hvac": 8.3, "topic_cleanliness": 4.2}, "top3": [["Maintenance", 22.2], ["Noise", 19.4], ["Management", 9.7]]}, {"id": "CHO-04", "name": "Quarry Wren", "market": "Charlottesville", "cur": 3.38, "prior": 3.75, "chg": -0.37, "reviews": 21, "neg": 4, "neg_pct": 19.0, "band": 0.62, "out": false, "mentions": 66, "shares": {"topic_maintenance": 22.7, "topic_noise": 16.7, "topic_management": 12.1, "topic_parking": 7.6, "topic_pests": 4.5, "topic_amenities": 10.6, "topic_hvac": 7.6, "topic_cleanliness": 3.0}, "top3": [["Maintenance", 22.7], ["Noise", 16.7], ["Management", 12.1]]}, {"id": "CHO-03", "name": "Larch Commons", "market": "Charlottesville", "cur": 3.52, "prior": 3.87, "chg": -0.35, "reviews": 48, "neg": 5, "neg_pct": 10.4, "band": 0.42, "out": false, "mentions": 149, "shares": {"topic_maintenance": 17.4, "topic_noise": 16.1, "topic_management": 10.1, "topic_parking": 10.7, "topic_pests": 8.1, "topic_amenities": 8.7, "topic_hvac": 4.0, "topic_cleanliness": 4.7}, "top3": [["Maintenance", 17.4], ["Noise", 16.1], ["Parking", 10.7]]}, {"id": "FAR-01", "name": "Lantern Row", "market": "Farmville", "cur": 3.44, "prior": 3.69, "chg": -0.25, "reviews": 52, "neg": 11, "neg_pct": 21.2, "band": 0.42, "out": false, "mentions": 156, "shares": {"topic_maintenance": 24.4, "topic_noise": 16.0, "topic_management": 9.0, "topic_parking": 12.2, "topic_pests": 9.0, "topic_amenities": 3.8, "topic_hvac": 1.9, "topic_cleanliness": 7.7}, "top3": [["Maintenance", 24.4], ["Noise", 16.0], ["Parking", 12.2]]}, {"id": "LYN-02", "name": "Tinsmith Lofts", "market": "Lynchburg", "cur": 3.5, "prior": 3.64, "chg": -0.14, "reviews": 32, "neg": 7, "neg_pct": 21.9, "band": 0.5, "out": false, "mentions": 104, "shares": {"topic_maintenance": 12.5, "topic_noise": 13.5, "topic_management": 18.3, "topic_parking": 9.6, "topic_pests": 6.7, "topic_amenities": 4.8, "topic_hvac": 8.7, "topic_cleanliness": 5.8}, "top3": [["Management", 18.3], ["Noise", 13.5], ["Maintenance", 12.5]]}, {"id": "BLA-01", "name": "Ridgeback Lofts", "market": "Blacksburg", "cur": 3.6, "prior": 3.71, "chg": -0.11, "reviews": 58, "neg": 10, "neg_pct": 17.2, "band": 0.42, "out": false, "mentions": 187, "shares": {"topic_maintenance": 20.3, "topic_noise": 17.6, "topic_management": 9.6, "topic_parking": 11.2, "topic_pests": 8.0, "topic_amenities": 6.4, "topic_hvac": 7.0, "topic_cleanliness": 7.0}, "top3": [["Maintenance", 20.3], ["Noise", 17.6], ["Parking", 11.2]]}, {"id": "BLA-03", "name": "Ironweed Terrace", "market": "Blacksburg", "cur": 3.12, "prior": 3.18, "chg": -0.06, "reviews": 49, "neg": 13, "neg_pct": 26.5, "band": 0.41, "out": false, "mentions": 141, "shares": {"topic_maintenance": 17.0, "topic_noise": 12.8, "topic_management": 8.5, "topic_parking": 14.2, "topic_pests": 9.2, "topic_amenities": 3.5, "topic_hvac": 5.7, "topic_cleanliness": 9.2}, "top3": [["Maintenance", 17.0], ["Parking", 14.2], ["Noise", 12.8]]}, {"id": "BLA-02", "name": "Harrow Glen", "market": "Blacksburg", "cur": 3.49, "prior": 3.47, "chg": 0.02, "reviews": 72, "neg": 13, "neg_pct": 18.1, "band": 0.34, "out": false, "mentions": 182, "shares": {"topic_maintenance": 14.8, "topic_noise": 15.4, "topic_management": 13.2, "topic_parking": 9.3, "topic_pests": 7.1, "topic_amenities": 8.8, "topic_hvac": 8.2, "topic_cleanliness": 4.4}, "top3": [["Noise", 15.4], ["Maintenance", 14.8], ["Management", 13.2]]}, {"id": "LYN-01", "name": "Kettle Ridge", "market": "Lynchburg", "cur": 3.13, "prior": 3.06, "chg": 0.07, "reviews": 79, "neg": 23, "neg_pct": 29.1, "band": 0.33, "out": false, "mentions": 203, "shares": {"topic_maintenance": 18.7, "topic_noise": 14.8, "topic_management": 10.3, "topic_parking": 11.8, "topic_pests": 6.9, "topic_amenities": 8.4, "topic_hvac": 6.4, "topic_cleanliness": 6.9}, "top3": [["Maintenance", 18.7], ["Noise", 14.8], ["Parking", 11.8]]}, {"id": "WAY-01", "name": "Sawtooth Meadow", "market": "Waynesboro", "cur": 3.65, "prior": 3.48, "chg": 0.17, "reviews": 60, "neg": 8, "neg_pct": 13.3, "band": 0.36, "out": false, "mentions": 190, "shares": {"topic_maintenance": 23.7, "topic_noise": 16.8, "topic_management": 12.6, "topic_parking": 7.9, "topic_pests": 7.4, "topic_amenities": 4.7, "topic_hvac": 4.2, "topic_cleanliness": 5.3}, "top3": [["Maintenance", 23.7], ["Noise", 16.8], ["Management", 12.6]]}, {"id": "CHO-02", "name": "Ashgrove Mews", "market": "Charlottesville", "cur": 3.84, "prior": 3.65, "chg": 0.19, "reviews": 58, "neg": 3, "neg_pct": 5.2, "band": 0.36, "out": false, "mentions": 173, "shares": {"topic_maintenance": 16.8, "topic_noise": 13.3, "topic_management": 9.8, "topic_parking": 12.1, "topic_pests": 9.2, "topic_amenities": 8.1, "topic_hvac": 9.2, "topic_cleanliness": 5.8}, "top3": [["Maintenance", 16.8], ["Noise", 13.3], ["Parking", 12.1]]}, {"id": "LYN-03", "name": "Hearthfield Place", "market": "Lynchburg", "cur": 3.54, "prior": 3.28, "chg": 0.26, "reviews": 39, "neg": 6, "neg_pct": 15.4, "band": 0.5, "out": false, "mentions": 106, "shares": {"topic_maintenance": 13.2, "topic_noise": 15.1, "topic_management": 8.5, "topic_parking": 6.6, "topic_pests": 8.5, "topic_amenities": 6.6, "topic_hvac": 7.5, "topic_cleanliness": 9.4}, "top3": [["Noise", 15.1], ["Maintenance", 13.2], ["Cleanliness", 9.4]]}, {"id": "CHO-01", "name": "Sumac Hollow", "market": "Charlottesville", "cur": 3.44, "prior": 3.08, "chg": 0.36, "reviews": 78, "neg": 14, "neg_pct": 17.9, "band": 0.31, "out": true, "mentions": 235, "shares": {"topic_maintenance": 22.1, "topic_noise": 13.2, "topic_management": 11.9, "topic_parking": 9.4, "topic_pests": 3.4, "topic_amenities": 6.8, "topic_hvac": 8.5, "topic_cleanliness": 4.7}, "top3": [["Maintenance", 22.1], ["Noise", 13.2], ["Management", 11.9]]}, {"id": "FAR-02", "name": "Briar Spur Townhomes", "market": "Farmville", "cur": 3.68, "prior": 3.11, "chg": 0.57, "reviews": 34, "neg": 4, "neg_pct": 11.8, "band": 0.53, "out": true, "mentions": 96, "shares": {"topic_maintenance": 15.6, "topic_noise": 21.9, "topic_management": 10.4, "topic_parking": 11.5, "topic_pests": 4.2, "topic_amenities": 10.4, "topic_hvac": 6.2, "topic_cleanliness": 3.1}, "top3": [["Noise", 21.9], ["Maintenance", 15.6], ["Parking", 11.5]]}];
const TOP8 = ["topic_maintenance", "topic_noise", "topic_management", "topic_parking", "topic_pests", "topic_amenities", "topic_hvac", "topic_cleanliness"];
const REG_AVG = 3.45;
let selRE = "WAY-02";
let reFilter = "all";

function hmClass(v) {
  if (v >= 25) return "hm4";
  if (v >= 18) return "hm3";
  if (v >= 12) return "hm2";
  if (v >= 6) return "hm1";
  return "hm0";
}

function renderShift() {
  const minS = 2.4, maxS = 4.6;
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
  const action = r.id === "WAY-02"
    ? "Start here: largest sentiment drop (−0.64, outside normal variation). Review repair turnaround, open work orders, and maintenance feedback with the site team."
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
rePick.value = selRE;
rePick.addEventListener("change", () => selectRE(rePick.value));

renderREPills(); selectRE(selRE);
