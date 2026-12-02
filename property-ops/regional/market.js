document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

// every figure comes from the page's data block (views/regional/wire_market.py cube), built from views/data
const MP = JSON.parse(document.getElementById("market-data").textContent);
const MP_ROWS = MP.rows;
let selId = MP.worst.id;  // open on the widest occupancy gap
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
  if (r.id === MP.worst.id) return `Coordinate pricing/concessions review with Leasing & Resident Experience; widest occupancy shortfall in the portfolio (${fmtSgn(r.gap," pts")} vs. ${r.market} comps).`;
  if (r.gap < -1 && !r.nopeer && r.ren_gap < 0) return "Audit asking rents vs. local comps and review 90-day renewal outreach before concessions widen.";
  if (r.gap < 0) return `Check unit availability, online pricing, and tour conversion against the ${MP.comps_n} local market comps.`;
  if (!r.nopeer && r.ren_gap < -2) return "Occupancy is healthy, but renewal conversion trails Kestrel peers—review renewal offers and maintenance sentiment.";
  if (r.nopeer) return "No comparable Kestrel peer for renewals; track occupancy directly against local market comps.";
  return "Outperforming local market occupancy; monitor asking rent headroom for upcoming renewals.";
}

function renderScatter() {
  const W = 560, H = 320, L = 46, R = 540, T = 20, B = 276;
  // the axes keep the approved range and widen only if a community falls outside it
  const gx = MP_ROWS.map(r => r.gap), gy = MP_ROWS.filter(r => !r.nopeer && r.ren_gap !== null).map(r => r.ren_gap).concat([0]);
  const xMin = Math.min(-5.5, Math.min(...gx) - 0.3), xMax = Math.max(7.5, Math.max(...gx) + 0.3);
  const yMin = Math.min(-7, Math.min(...gy) - 0.3), yMax = Math.max(11, Math.max(...gy) + 0.3);
  const ticks = (lo, hi, step) => { const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) t.push(v); return t; };
  const sx = v => L + (v - xMin) / (xMax - xMin) * (R - L);
  const sy = v => B - (v - yMin) / (yMax - yMin) * (B - T);
  let out = "";
  ticks(xMin, xMax, 2).forEach(v => {
    out += `<line x1="${sx(v).toFixed(1)}" x2="${sx(v).toFixed(1)}" y1="${T}" y2="${B}" class="${v===0?'zero':'grid'}"/>`;
    out += `<text x="${sx(v).toFixed(1)}" y="${B+15}" class="ax" text-anchor="middle">${v>0?'+'+v:v}</text>`;
  });
  ticks(yMin, yMax, 5).forEach(v => {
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
        <div class="meta">Market comp: ${r.mkt.toFixed(1)}% (${MP.comps_n} properties)</div>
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
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && MP_ROWS.some(r => r.id === initProp)) selId = initProp;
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
