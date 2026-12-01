document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

const LS_ROWS = [{"id": "BLA-01", "name": "Ridgeback Lofts", "market": "Blacksburg", "units": 192, "occ": 174, "ntc": 0, "vac": 18, "unleased": 18, "leads": 891, "tours": 267, "apps": 104, "leases": 78, "lt": 29.97, "ta": 38.95, "al": 75.0, "ll": 8.75, "resp": 1.6, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "BLA-02", "name": "Harrow Glen", "market": "Blacksburg", "units": 156, "occ": 141, "ntc": 6, "vac": 9, "unleased": 15, "leads": 790, "tours": 240, "apps": 91, "leases": 82, "lt": 30.38, "ta": 37.92, "al": 90.11, "ll": 10.38, "resp": 2.8, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "BLA-03", "name": "Ironweed Terrace", "market": "Blacksburg", "units": 120, "occ": 108, "ntc": 3, "vac": 9, "unleased": 12, "leads": 595, "tours": 181, "apps": 69, "leases": 60, "lt": 30.42, "ta": 38.12, "al": 86.96, "ll": 10.08, "resp": 1.5, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "CHO-01", "name": "Sumac Hollow", "market": "Charlottesville", "units": 216, "occ": 194, "ntc": 6, "vac": 16, "unleased": 22, "leads": 992, "tours": 296, "apps": 113, "leases": 97, "lt": 29.84, "ta": 38.18, "al": 85.84, "ll": 9.78, "resp": 1.9, "hasFinding": true, "hl": "Current &middot; conversion: 12 months to October 2026; response: October 2026 &middot; Current context", "finding": "Lead-to-lease conversion is 9.8% and average lead response is 1.9 hours. Earlier operating concerns at Sumac Hollow are historical and are not current leasing findings.", "action": ""}, {"id": "CHO-02", "name": "Ashgrove Mews", "market": "Charlottesville", "units": 168, "occ": 148, "ntc": 2, "vac": 18, "unleased": 20, "leads": 795, "tours": 232, "apps": 87, "leases": 67, "lt": 29.18, "ta": 37.5, "al": 77.01, "ll": 8.43, "resp": 3.1, "hasFinding": true, "hl": "Current &middot; conversion: 12 months to October 2026; response: October 2026 &middot; Under investigation. Cause not yet confirmed.", "finding": "Average lead response is 3.1 hours, the slowest in the region. Conversion is 8.4%, but it is not the lowest.", "action": "Review lead coverage and first-response practices separately from conversion performance."}, {"id": "CHO-03", "name": "Larch Commons", "market": "Charlottesville", "units": 120, "occ": 117, "ntc": 1, "vac": 2, "unleased": 3, "leads": 381, "tours": 98, "apps": 38, "leases": 36, "lt": 25.72, "ta": 38.78, "al": 94.74, "ll": 9.45, "resp": 2.9, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "CHO-04", "name": "Quarry Wren", "market": "Charlottesville", "units": 72, "occ": 69, "ntc": 1, "vac": 2, "unleased": 3, "leads": 138, "tours": 41, "apps": 15, "leases": 13, "lt": 29.71, "ta": 36.59, "al": 86.67, "ll": 9.42, "resp": 2.3, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "FAR-01", "name": "Lantern Row", "market": "Farmville", "units": 144, "occ": 126, "ntc": 0, "vac": 18, "unleased": 18, "leads": 687, "tours": 207, "apps": 78, "leases": 54, "lt": 30.13, "ta": 37.68, "al": 69.23, "ll": 7.86, "resp": 2.9, "hasFinding": true, "hl": "Current &middot; conversion: 12 months to October 2026; response: October 2026 &middot; Under investigation. Cause not yet confirmed.", "finding": "Lead-to-lease conversion is 7.9%, with a 2.9-hour response time. This is one part of a broader current operating review that also includes the October occupancy gap and resident feedback. The data does not establish a single shared cause.", "action": ""}, {"id": "FAR-02", "name": "Briar Spur Townhomes", "market": "Farmville", "units": 96, "occ": 90, "ntc": 1, "vac": 5, "unleased": 6, "leads": 420, "tours": 126, "apps": 47, "leases": 37, "lt": 30.0, "ta": 37.3, "al": 78.72, "ll": 8.81, "resp": 2.6, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "LYN-01", "name": "Kettle Ridge", "market": "Lynchburg", "units": 204, "occ": 186, "ntc": 7, "vac": 11, "unleased": 18, "leads": 1027, "tours": 313, "apps": 117, "leases": 80, "lt": 30.48, "ta": 37.38, "al": 68.38, "ll": 7.79, "resp": 1.9, "hasFinding": true, "hl": "Current &middot; conversion: 12 months to October 2026; staffing record: October 2026 &middot; Under investigation. Cause not yet confirmed.", "finding": "Lead-to-lease conversion is 7.8%, with application-to-lease at 68.4%. An unfilled authorized position (Make-Ready Technician) is also recorded in the October 2026 staffing record.", "action": "Review application outcomes and unit readiness alongside staffing coverage, but do not assume the vacancy caused the conversion result."}, {"id": "LYN-02", "name": "Tinsmith Lofts", "market": "Lynchburg", "units": 84, "occ": 74, "ntc": 3, "vac": 7, "unleased": 10, "leads": 434, "tours": 133, "apps": 53, "leases": 41, "lt": 30.65, "ta": 39.85, "al": 77.36, "ll": 9.45, "resp": 1.7, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "LYN-03", "name": "Hearthfield Place", "market": "Lynchburg", "units": 112, "occ": 106, "ntc": 2, "vac": 4, "unleased": 6, "leads": 386, "tours": 99, "apps": 40, "leases": 28, "lt": 25.65, "ta": 40.4, "al": 70.0, "ll": 7.25, "resp": 1.8, "hasFinding": true, "hl": "Current &middot; conversion: 12 months to October 2026; response: October 2026 &middot; Under investigation. Cause not yet confirmed.", "finding": "Lead-to-lease conversion is 7.3%, the lowest in the region. The largest relative weakness is at lead-to-tour (25.6%). Average response is 1.8 hours, faster than the regional average.", "action": "Review lead source and quality, availability, pricing, tour scheduling, and follow-up before assigning a cause."}, {"id": "WAY-01", "name": "Sawtooth Meadow", "market": "Waynesboro", "units": 180, "occ": 163, "ntc": 5, "vac": 12, "unleased": 17, "leads": 852, "tours": 258, "apps": 95, "leases": 87, "lt": 30.28, "ta": 36.82, "al": 91.58, "ll": 10.21, "resp": 2.0, "hasFinding": false, "hl": "", "finding": "", "action": ""}, {"id": "WAY-02", "name": "Dovetail Court", "market": "Waynesboro", "units": 60, "occ": 57, "ntc": 1, "vac": 2, "unleased": 3, "leads": 145, "tours": 38, "apps": 15, "leases": 11, "lt": 26.21, "ta": 39.47, "al": 73.33, "ll": 7.59, "resp": 2.8, "hasFinding": false, "hl": "", "finding": "", "action": ""}];
const LS_FUNNEL = [
  {stage:"Leads", n:8533, share:100.0, step:null},
  {stage:"Tours", n:2529, share:29.6, step:29.6, tag:"Largest drop"},
  {stage:"Applications", n:962, share:11.3, step:38.0},
  {stage:"Approvals", n:775, share:9.1, step:80.6},
  {stage:"Move-ins", n:771, share:9.0, step:99.5}
];
const PORT_RESP = 2.27;
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

const med = arr => { const s = [...arr].sort((a,b)=>a-b); const m = Math.floor(s.length/2); return s.length%2 ? s[m] : (s[m-1]+s[m])/2; };
const MED = { lt: med(LS_ROWS.map(r=>r.lt)), ta: med(LS_ROWS.map(r=>r.ta)), al: med(LS_ROWS.map(r=>r.al)), ll: med(LS_ROWS.map(r=>r.ll)) };

// Strip
const totU = LS_ROWS.reduce((s,r)=>s+r.units,0);
const totOcc = LS_ROWS.reduce((s,r)=>s+r.occ,0);
const totVac = LS_ROWS.reduce((s,r)=>s+r.vac,0);
const totNtc = LS_ROWS.reduce((s,r)=>s+r.ntc,0);
const slowN = LS_ROWS.filter(r=>r.resp > PORT_RESP).length;
document.getElementById("lsStrip").innerHTML = `
  <div class="ed-k">
    <span class="ed-k-lbl">Portfolio Occupancy</span>
    <span class="ed-k-val">${(totOcc/totU*100).toFixed(1)}%</span>
    <span class="ed-k-sub">${totOcc.toLocaleString()} / ${totU.toLocaleString()} units · ${totVac} vacant · ${totNtc} notice</span>
  </div>
  <div class="ed-k">
    <span class="ed-k-lbl">Lead to Move-In (12m)</span>
    <span class="ed-k-val">${(LS_FUNNEL[4].n/LS_FUNNEL[0].n*100).toFixed(1)}%</span>
    <span class="ed-k-sub">${LS_FUNNEL[4].n} move-ins from ${LS_FUNNEL[0].n.toLocaleString()} leads</span>
  </div>
  <div class="ed-k">
    <span class="ed-k-lbl">Largest Drop-Off</span>
    <span class="ed-k-val flag">${LS_FUNNEL[1].step.toFixed(1)}%</span>
    <span class="ed-k-sub">Lead to tour · ${(100 - LS_FUNNEL[1].step).toFixed(1)}% exit before touring</span>
  </div>
  <div class="ed-k">
    <span class="ed-k-lbl">Average First Response</span>
    <span class="ed-k-val">${PORT_RESP.toFixed(2)} h</span>
    <span class="ed-k-sub">${slowN} of 14 communities slower than average</span>
  </div>
`;

// Status bars
document.getElementById("lsStatLeg").innerHTML = `
  <li><span class="sw st-occ"></span>Occupied <b>${totOcc.toLocaleString()}</b></li>
  <li><span class="sw st-ntc"></span>Notice unrented <b>${totNtc}</b></li>
  <li><span class="sw st-vac"></span>Vacant <b>${totVac}</b></li>
`;
const maxU = Math.max(...LS_ROWS.map(r=>r.units));
const byUnl = [...LS_ROWS].sort((a,b) => b.unleased/b.units - a.unleased/a.units);
document.getElementById("lsStatus").innerHTML = byUnl.map(r => `
  <li class="sbar-row" data-cid="${r.id}">
    <span><b>${esc(r.name)}</b></span>
    <span class="sbar-trk" style="width:${(r.units/maxU*100).toFixed(1)}%">
      <span class="st-occ" style="flex:${r.occ}" title="${r.occ} occupied"></span>
      ${r.ntc ? `<span class="st-ntc" style="flex:${r.ntc}" title="${r.ntc} notice unrented"></span>` : ""}
      ${r.vac ? `<span class="st-vac" style="flex:${r.vac}" title="${r.vac} vacant"></span>` : ""}
    </span>
    <span class="num" style="text-align:right;color:var(--ink-2)">${r.ntc ? r.ntc + " ntc · " : ""}<b style="color:var(--ink)">${r.vac} vac</b></span>
  </li>
`).join("");
document.querySelectorAll("#lsStatus .sbar-row").forEach(el => el.addEventListener("click", () => openDrawer(el.dataset.cid)));

// Funnel
const widths = [100, 56, 36, 30, 29];
let fhtml = "";
LS_FUNNEL.forEach((f, i) => {
  if (f.step !== null) {
    fhtml += `<li class="f3d">↓ ${LS_FUNNEL[i-1].stage} to ${f.stage.toLowerCase()}: <b>${f.step.toFixed(1)}%</b>${f.tag ? `<span class="f3tag">${f.tag}</span>` : ""}</li>`;
  }
  const nextW = i < widths.length - 1 ? widths[i+1] / widths[i] : 0.94;
  const inset = ((1 - nextW) / 2 * 100).toFixed(1);
  fhtml += `<li class="f3">
    <span class="f3n">${f.stage}</span>
    <span class="f3t"><span class="f3bar ${i === 4 ? "hi" : ""}" style="width:${widths[i]}%;clip-path:polygon(0 0,100% 0,${(100 - +inset).toFixed(1)}% 100%,${inset}% 100%)"></span></span>
    <span class="f3v"><b>${f.n.toLocaleString()}</b> <span style="color:var(--ink-2)">| ${f.share.toFixed(1)}%</span></span>
  </li>`;
});
document.getElementById("lsFunnel").innerHTML = fhtml;

// Scorecard
let curFilter = "all", sortKey = "ll", sortAsc = true;
function heatCls(val, m) {
  const rel = (val - m) / m * 100;
  if (rel <= -10) return "lo3";
  if (rel <= -5) return "lo2";
  if (rel < 0) return "lo1";
  if (rel < 5) return "hi1";
  if (rel < 10) return "hi2";
  return "hi3";
}
function weakestKey(r) {
  const diffs = [["lt", (r.lt - MED.lt)/MED.lt], ["ta", (r.ta - MED.ta)/MED.ta], ["al", (r.al - MED.al)/MED.al]];
  diffs.sort((a,b) => a[1] - b[1]);
  return diffs[0][1] < 0 ? diffs[0][0] : null;
}

function renderTable() {
  let rows = LS_ROWS.filter(r => {
    if (curFilter === "below") return r.ll < MED.ll;
    if (curFilter === "slow") return r.resp > PORT_RESP;
    if (curFilter === "both") return r.ll < MED.ll && r.resp > PORT_RESP;
    if (curFilter === "finding") return r.hasFinding;
    return true;
  });
  rows.sort((a, b) => {
    if (sortKey === "name") return sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    return sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey];
  });
  document.getElementById("lsStatusTxt").textContent = `Showing ${rows.length} of ${LS_ROWS.length} communities`;
  document.getElementById("lsBody").innerHTML = rows.map(r => {
    const wk = weakestKey(r);
    const slow = r.resp > PORT_RESP;
    return `<tr>
      <td>
        <div class="comm-cell">
          <div><span class="comm-name">${esc(r.name)}</span><span class="sub">${esc(r.market)}</span></div>
          <button type="button" class="plus-btn ${r.hasFinding ? "has-flag" : ""}" data-cid="${r.id}" title="${r.hasFinding ? "Active finding — open panel" : "Open community details"}" aria-label="Open findings for ${esc(r.name)}">+</button>
        </div>
      </td>
      <td class="num"><b>${r.unleased}</b><span class="sub">${r.vac} vac · ${r.ntc} ntc</span></td>
      <td class="hc ${heatCls(r.lt, MED.lt)} ${wk === "lt" ? "wk" : ""}">${r.lt.toFixed(1)}%</td>
      <td class="hc ${heatCls(r.ta, MED.ta)} ${wk === "ta" ? "wk" : ""}">${r.ta.toFixed(1)}%</td>
      <td class="hc ${heatCls(r.al, MED.al)} ${wk === "al" ? "wk" : ""}">${r.al.toFixed(1)}%</td>
      <td class="hc ${heatCls(r.ll, MED.ll)}"><b>${r.ll.toFixed(1)}%</b></td>
      <td class="num"><b style="color:${slow ? "var(--flag-text)" : "var(--ok)"}">${r.resp.toFixed(1)} h</b><span class="sub">${slow ? "slower" : "faster"}</span></td>
    </tr>`;
  }).join("");

  document.querySelectorAll("#lsBody .plus-btn").forEach(btn => {
    btn.addEventListener("click", () => openDrawer(btn.dataset.cid));
  });
}

document.querySelectorAll("#lsPills .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    curFilter = btn.dataset.f;
    document.querySelectorAll("#lsPills .pill").forEach(b => { b.classList.toggle("active", b===btn); b.setAttribute("aria-pressed", b===btn?"true":"false"); });
    renderTable();
  });
});
document.querySelectorAll("#lsTable thead th[data-sort]").forEach(th => {
  th.querySelector("button").addEventListener("click", () => {
    const k = th.dataset.sort;
    if (sortKey === k) sortAsc = !sortAsc; else { sortKey = k; sortAsc = (k === "name" || k === "ll"); }
    document.querySelectorAll("#lsTable thead th[data-sort]").forEach(t => t.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", sortAsc ? "ascending" : "descending");
    renderTable();
  });
});

// Slide-out Findings Drawer
const drawer = document.getElementById("lsDrawer");
const backdrop = document.getElementById("lsBackdrop");
function openDrawer(cid) {
  const r = LS_ROWS.find(x => x.id === cid);
  if (!r) return;
  const wkMap = {lt: "Lead to tour", ta: "Tour to application", al: "Application to lease"};
  const wk = wkMap[weakestKey(r)] || "None below median";
  document.getElementById("lsDrTitle").textContent = r.name;
  document.getElementById("lsDrSub").textContent = `${r.market} · ${r.units} units · ${r.hasFinding ? "Active leasing finding" : "Tracked figures only"}`;
  document.getElementById("lsDrBody").innerHTML = `
    <dl class="dl-grid">
      <div><dt>Vacant</dt><dd>${r.vac}</dd></div>
      <div><dt>Notice Unrented</dt><dd>${r.ntc}</dd></div>
      <div><dt>Lead to Lease</dt><dd style="color:${r.ll < MED.ll ? "var(--flag-text)" : "var(--ok)"}">${r.ll.toFixed(1)}%</dd></div>
      <div><dt>First Response</dt><dd style="color:${r.resp > PORT_RESP ? "var(--flag-text)" : "var(--ok)"}">${r.resp.toFixed(1)} h</dd></div>
      <div><dt>Weakest Stage</dt><dd style="font-size:13.5px">${wk}</dd></div>
      <div><dt>12m Leads</dt><dd>${r.leads.toLocaleString()}</dd></div>
    </dl>
    ${r.hasFinding ? `
      <div style="margin-bottom:12px"><span class="tag flag">Current Finding</span> <span style="font-size:12px;color:var(--ink-2);margin-left:6px">Under investigation · Cause not yet confirmed</span></div>
      <p style="font-size:14px;margin:0 0 12px">${esc(r.finding)}</p>
      ${r.action ? `<div class="action-box"><b>Recommended next step:</b> ${esc(r.action)}</div>` : ""}
    ` : `
      <div style="margin-bottom:10px"><span class="tag ok">No Active Finding</span></div>
      <p style="color:var(--ink-2)">No active leasing finding for ${esc(r.name)} in October 2026. All stage rates and first-response times are tracked in the scorecard.</p>
    `}
    <div style="margin-top:20px;border-top:1px solid var(--rule);padding-top:12px">
      <div class="master-lbl" style="margin-bottom:8px">Jump to another community</div>
      <div class="pills">
        ${LS_ROWS.filter(x => x.hasFinding).map(x => `<button type="button" class="pill ${x.id === r.id ? "active" : ""}" onclick="openDrawer('${x.id}')">${esc(x.name)}</button>`).join("")}
      </div>
    </div>
  `;
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  backdrop.classList.add("open");
}
function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("open");
}
document.getElementById("lsDrClose").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

renderTable();
