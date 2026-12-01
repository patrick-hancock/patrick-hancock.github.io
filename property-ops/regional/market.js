document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

const MP_ROWS = [{"id": "FAR-01", "name": "Lantern Row", "market": "Farmville", "type": "student", "units": 144, "occ": 87.5, "mkt": 91.6, "gap": -4.1, "ren": 56.3, "ren_peer": 58.9, "ren_gap": -2.6, "nopeer": false}, {"id": "WAY-01", "name": "Sawtooth Meadow", "market": "Waynesboro", "type": "garden", "units": 180, "occ": 93.3, "mkt": 97.0, "gap": -3.7, "ren": 47.5, "ren_peer": 51.0, "ren_gap": -3.5, "nopeer": false}, {"id": "BLA-01", "name": "Ridgeback Lofts", "market": "Blacksburg", "type": "student", "units": 192, "occ": 90.6, "mkt": 93.8, "gap": -3.2, "ren": 58.9, "ren_peer": 56.3, "ren_gap": 2.6, "nopeer": false}, {"id": "CHO-02", "name": "Ashgrove Mews", "market": "Charlottesville", "type": "mid-rise", "units": 168, "occ": 89.3, "mkt": 91.1, "gap": -1.8, "ren": 54.3, "ren_peer": 49.4, "ren_gap": 4.9, "nopeer": false}, {"id": "BLA-03", "name": "Ironweed Terrace", "market": "Blacksburg", "type": "garden", "units": 120, "occ": 92.5, "mkt": 93.8, "gap": -1.3, "ren": 48.7, "ren_peer": 51.0, "ren_gap": -2.3, "nopeer": false}, {"id": "WAY-02", "name": "Dovetail Court", "market": "Waynesboro", "type": "affordable senior", "units": 60, "occ": 96.7, "mkt": 97.0, "gap": -0.4, "ren": 81.4, "ren_peer": null, "ren_gap": 33.9, "nopeer": true}, {"id": "BLA-02", "name": "Harrow Glen", "market": "Blacksburg", "type": "garden", "units": 156, "occ": 94.2, "mkt": 93.8, "gap": 0.4, "ren": 51.0, "ren_peer": 48.7, "ren_gap": 2.3, "nopeer": false}, {"id": "CHO-01", "name": "Sumac Hollow", "market": "Charlottesville", "type": "garden", "units": 216, "occ": 92.6, "mkt": 91.1, "gap": 1.5, "ren": 52.6, "ren_peer": 48.7, "ren_gap": 3.8, "nopeer": false}, {"id": "LYN-02", "name": "Tinsmith Lofts", "market": "Lynchburg", "type": "mid-rise", "units": 84, "occ": 91.7, "mkt": 89.6, "gap": 2.1, "ren": 49.4, "ren_peer": 54.3, "ren_gap": -4.9, "nopeer": false}, {"id": "FAR-02", "name": "Briar Spur Townhomes", "market": "Farmville", "type": "townhome", "units": 96, "occ": 94.8, "mkt": 91.6, "gap": 3.2, "ren": 60.0, "ren_peer": null, "ren_gap": 3.7, "nopeer": true}, {"id": "LYN-01", "name": "Kettle Ridge", "market": "Lynchburg", "type": "garden", "units": 204, "occ": 94.6, "mkt": 89.6, "gap": 5.0, "ren": 58.7, "ren_peer": 48.7, "ren_gap": 10.0, "nopeer": false}, {"id": "CHO-04", "name": "Quarry Wren", "market": "Charlottesville", "type": "senior 55+", "units": 72, "occ": 97.2, "mkt": 91.1, "gap": 6.1, "ren": 80.8, "ren_peer": null, "ren_gap": 26.5, "nopeer": true}, {"id": "LYN-03", "name": "Hearthfield Place", "market": "Lynchburg", "type": "affordable", "units": 112, "occ": 96.4, "mkt": 89.6, "gap": 6.8, "ren": 74.1, "ren_peer": 70.6, "ren_gap": 3.5, "nopeer": false}, {"id": "CHO-03", "name": "Larch Commons", "market": "Charlottesville", "type": "affordable", "units": 120, "occ": 98.3, "mkt": 91.1, "gap": 7.2, "ren": 70.6, "ren_peer": 74.1, "ren_gap": -3.5, "nopeer": false}];
let selId = "FAR-01";
let mpFilter = "all";
let mpSort = "gap";
let mpAsc = true;

function fmtSgn(v, u="") {
  if (v === null || v === undefined) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + u;
}

function statusFor(r) {
  if (r.gap < -1 && !r.nopeer && r.ren_gap < -1) return ["Dual pressure", "flag"];
  if (r.gap < 0) return ["Below market", "note"];
  if (!r.nopeer && r.ren_gap < -2) return ["Retention watch", "note"];
  return ["On track", "ok"];
}

function actionFor(r) {
  if (r.id === "FAR-01") return "Coordinate pricing/concessions review with Leasing & Resident Experience; widest occupancy shortfall in the portfolio (−4.1 pts vs. Farmville comps).";
  if (r.gap < -1 && !r.nopeer && r.ren_gap < 0) return "Audit asking rents vs. local comps and review 90-day renewal outreach before concessions widen.";
  if (r.gap < 0) return "Check unit availability, online pricing, and tour conversion against the 4 local market comps.";
  if (!r.nopeer && r.ren_gap < -2) return "Occupancy is healthy, but renewal conversion trails Kestrel peers—review renewal offers and maintenance sentiment.";
  if (r.nopeer) return "No comparable Kestrel peer for renewals; track occupancy directly against local market comps.";
  return "Outperforming local market occupancy; monitor asking rent headroom for upcoming renewals.";
}

function renderScatter() {
  const W = 560, H = 320, L = 46, R = 540, T = 20, B = 276;
  const xMin = -5.5, xMax = 7.5, yMin = -7, yMax = 11;
  const sx = v => L + (v - xMin) / (xMax - xMin) * (R - L);
  const sy = v => B - (v - yMin) / (yMax - yMin) * (B - T);
  let out = "";
  [-4,-2,0,2,4,6].forEach(v => {
    out += `<line x1="${sx(v).toFixed(1)}" x2="${sx(v).toFixed(1)}" y1="${T}" y2="${B}" class="${v===0?'zero':'grid'}"/>`;
    out += `<text x="${sx(v).toFixed(1)}" y="${B+15}" class="ax" text-anchor="middle">${v>0?'+'+v:v}</text>`;
  });
  [-5,0,5,10].forEach(v => {
    out += `<line x1="${L}" x2="${R}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}" class="${v===0?'zero':'grid'}"/>`;
    out += `<text x="${L-6}" y="${sy(v)+4}" class="ax" text-anchor="end">${v>0?'+'+v:v}</text>`;
  });
  out += `<text x="${(L+R)/2}" y="${B+34}" class="ax" text-anchor="middle">Occupancy vs. Market (percentage points)</text>`;
  out += `<text x="14" y="${(T+B)/2}" class="ax" text-anchor="middle" transform="rotate(-90 14 ${(T+B)/2})">Renewals vs. Peers (pts)</text>`;
  out += `<text x="${L+6}" y="${T+14}" class="qc">Low occ · Strong renewals</text>`;
  out += `<text x="${R-6}" y="${T+14}" class="qc" text-anchor="end">Outperforming both</text>`;
  out += `<text x="${L+6}" y="${B-8}" class="qc">Dual pressure (priority)</text>`;
  out += `<text x="${R-6}" y="${B-8}" class="qc" text-anchor="end">Strong occ · Retention watch</text>`;

  // Simple greedy label placement so no 2 labels overlap
  const placed = [];
  MP_ROWS.forEach(r => {
    const px = sx(r.gap), py = sy(r.nopeer ? 0 : r.ren_gap);
    const w = r.name.length * 5.6 + 6;
    const cands = [[px+8, py+3, "start"], [px-8, py+3, "end"], [px, py-10, "middle"], [px, py+16, "middle"], [px+8, py-9, "start"], [px-8, py+15, "end"]];
    let pick = cands[0];
    for (const c of cands) {
      const x0 = c[2]==="start" ? c[0] : c[2]==="end" ? c[0]-w : c[0]-w/2;
      const box = [x0, c[1]-11, x0+w, c[1]+3];
      const oob = box[0] < L || box[2] > R || box[1] < T || box[3] > B;
      const hit = placed.some(b => Math.min(box[2],b[2])-Math.max(box[0],b[0]) > 0 && Math.min(box[3],b[3])-Math.max(box[1],b[1]) > 0);
      if (!oob && !hit) { pick = c; placed.push(box); break; }
    }
    const cls = r.nopeer ? "hol" : (r.gap < 0 ? "dot flag" : "dot ok");
    const act = r.id === selId ? " active" : "";
    const showLbl = r.id === selId || r.gap <= -1.0 || r.gap >= 3.5 || (!r.nopeer && Math.abs(r.ren_gap) >= 4.5);
    out += `<g class="pt${act}" data-id="${r.id}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12" fill="transparent"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5.5" class="${cls}"/><title>${r.name}: Occ ${fmtSgn(r.gap,' pts')} vs market${r.nopeer?' (no peer)':', Ren '+fmtSgn(r.ren_gap,' pts')}</title>${showLbl ? `<text x="${pick[0].toFixed(1)}" y="${pick[1].toFixed(1)}" class="plab" text-anchor="${pick[2]}">${r.name}</text>` : ''}</g>`;
  });
  document.getElementById("mpScatter").innerHTML = `<svg class="mp-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Occupancy vs market and renewals vs peers scatter">${out}</svg>`;
  document.querySelectorAll("#mpScatter .pt").forEach(g => g.addEventListener("click", () => selectMP(g.dataset.id)));
}

function renderSpot() {
  const r = MP_ROWS.find(x => x.id === selId) || MP_ROWS[0];
  const [stLbl, stCls] = statusFor(r);
  const occW = Math.min(100, Math.max(0, (r.occ - 75) / 25 * 100));
  const mktW = Math.min(100, Math.max(0, (r.mkt - 75) / 25 * 100));
  const renHtml = r.nopeer
    ? `<div class="kpi-mini"><div class="lbl">Renewals vs. Kestrel Peers</div><div class="big">${r.ren !== null ? r.ren.toFixed(1)+'%' : 'N/A'}</div><div class="meta">No comparable peer group in portfolio</div></div>`
    : `<div class="kpi-mini"><div class="lbl">Renewals vs. Kestrel Peers</div><div class="big" style="color:${r.ren_gap<0?'var(--flag-text)':'var(--ok)'}">${r.ren.toFixed(1)}% <span style="font-size:15px">(${fmtSgn(r.ren_gap,' pts')})</span></div><div class="meta">Peer benchmark: ${r.ren_peer.toFixed(1)}%</div></div>`;
  document.getElementById("mpSpot").innerHTML = `
    <div class="spot-head">
      <div><h3>${r.name}</h3><div class="spot-sub">${r.market} · ${r.type} · ${r.units} units</div></div>
      <span class="tag ${stCls}">${stLbl}</span>
    </div>
    <div class="kpi-pair">
      <div class="kpi-mini">
        <div class="lbl">Occupancy vs. Market</div>
        <div class="big" style="color:${r.gap<0?'var(--flag-text)':'var(--ok)'}">${r.occ.toFixed(1)}% <span style="font-size:15px">(${fmtSgn(r.gap,' pts')})</span></div>
        <div class="bar-trk"><div class="fill" style="left:0;width:${occW.toFixed(1)}%;background:${r.gap<0?'var(--flag)':'var(--ok)'}"></div><div class="ref" style="left:${mktW.toFixed(1)}%" title="Market comp: ${r.mkt}%"></div></div>
        <div class="meta">Market comp: ${r.mkt.toFixed(1)}% (4 properties)</div>
      </div>
      ${renHtml}
    </div>
    <div class="action-box"><b>Operational next step:</b> ${actionFor(r)}</div>`;
}

function renderPills() {
  const counts = {
    all: MP_ROWS.length,
    occ: MP_ROWS.filter(r => r.gap < 0).length,
    ren: MP_ROWS.filter(r => !r.nopeer && r.ren_gap < 0).length,
    both: MP_ROWS.filter(r => r.gap < 0 && !r.nopeer && r.ren_gap < 0).length,
  };
  const defs = [["all", `All ${counts.all}`], ["occ", `Below Market (${counts.occ})`], ["ren", `Below Peer Renewals (${counts.ren})`], ["both", `Dual Pressure (${counts.both})`]];
  const host = document.getElementById("mpPills");
  host.innerHTML = defs.map(([k, l]) => `<button type="button" class="pill" data-f="${k}" aria-pressed="${mpFilter===k}">${l}</button>`).join("");
  host.querySelectorAll(".pill").forEach(b => b.addEventListener("click", () => { mpFilter = b.dataset.f; renderPills(); renderTable(); }));
}

function mpTone(v) {
  if (v === null || v === undefined) return "";
  if (v <= -2.5) return "mp-lo2";
  if (v < 0) return "mp-lo1";
  if (v >= 2.5) return "mp-hi2";
  return "mp-hi1";
}

function renderTable() {
  let rows = [...MP_ROWS];
  if (mpFilter === "occ") rows = rows.filter(r => r.gap < 0);
  if (mpFilter === "ren") rows = rows.filter(r => !r.nopeer && r.ren_gap < 0);
  if (mpFilter === "both") rows = rows.filter(r => r.gap < 0 && !r.nopeer && r.ren_gap < 0);
  rows.sort((a, b) => {
    const va = a[mpSort], vb = b[mpSort];
    if (typeof va === "string") return mpAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    const na = va === null ? 999 : va, nb = vb === null ? 999 : vb;
    return mpAsc ? na - nb : nb - na;
  });
  document.getElementById("mpStatus").textContent = `Showing ${rows.length} of ${MP_ROWS.length} communities · Rust-flagged rows need immediate attention`;
  document.getElementById("mpBody").innerHTML = rows.map(r => {
    const [stLbl, stCls] = statusFor(r);
    const isPrio = stCls === "flag" || r.gap <= -2.5;
    return `<tr class="${isPrio?'prio-row ':''}${r.id===selId?'active':''}" data-id="${r.id}">
      <td><b>${r.name}</b><span class="sub">${r.type} · ${r.units} units</span></td>
      <td>${r.market}</td>
      <td class="num">${r.occ.toFixed(1)}%</td>
      <td class="num">${r.mkt.toFixed(1)}%</td>
      <td class="num"><span class="mp-cell ${mpTone(r.gap)}">${fmtSgn(r.gap,' pts')}</span></td>
      <td class="num">${r.ren!==null?r.ren.toFixed(1)+'%':'—'}</td>
      <td class="num">${r.nopeer?'<span style="color:var(--ink-2)">No peer</span>':`<span class="mp-cell ${mpTone(r.ren_gap)}">${fmtSgn(r.ren_gap,' pts')}</span>`}</td>
      <td><span class="tag ${stCls}">${stLbl}</span></td>
    </tr>`;
  }).join("");
  document.querySelectorAll("#mpBody tr").forEach(tr => tr.addEventListener("click", () => selectMP(tr.dataset.id)));
}

function selectMP(id) {
  selId = id;
  document.getElementById("mpPick").value = id;
  renderScatter(); renderSpot(); renderTable();
}

const mpPick = document.getElementById("mpPick");
mpPick.innerHTML = MP_ROWS.slice().sort((a,b) => a.name.localeCompare(b.name)).map(r => `<option value="${r.id}">${r.name} (${r.market})</option>`).join("");
mpPick.value = selId;
mpPick.addEventListener("change", () => selectMP(mpPick.value));

document.querySelectorAll("#mpTable thead th[data-k]").forEach(th => {
  th.querySelector("button").addEventListener("click", () => {
    const k = th.dataset.k;
    if (mpSort === k) mpAsc = !mpAsc; else { mpSort = k; mpAsc = k === "name" || k === "market" || k === "gap" || k === "ren_gap"; }
    document.querySelectorAll("#mpTable thead th").forEach(x => x.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", mpAsc ? "ascending" : "descending");
    renderTable();
  });
});

renderPills(); selectMP(selId);
