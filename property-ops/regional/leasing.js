document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

// Every figure comes from the page's data block (built from views/data by wire_leasing.py)
const LS_DATA = JSON.parse(document.getElementById("leasing-data").textContent);
const LS_ROWS = LS_DATA.rows;
const LS_FUNNEL = LS_DATA.funnel;
const PORT_RESP = LS_DATA.meta.respAvg;
const LS_MONTH = LS_DATA.meta.month;
document.querySelectorAll("[data-ls]").forEach(el => { const v = LS_DATA.meta.text[el.dataset.ls]; if (v !== undefined) el.textContent = v; });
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
    <span class="ed-k-sub">${slowN} of ${LS_ROWS.length} communities slower than average</span>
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
let curFilter = "all", sortKey = "ll", sortAsc = true, activeCid = null;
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
    return `<tr class="${r.id === activeCid ? "active" : ""}" data-cid="${r.id}">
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
  activeCid = cid;
  renderTable();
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
      <p style="color:var(--ink-2)">No active leasing finding for ${esc(r.name)} in ${esc(LS_MONTH)}. All stage rates and first-response times are tracked in the scorecard.</p>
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
  activeCid = null;
  renderTable();
}
document.getElementById("lsDrClose").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

renderTable();
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && LS_ROWS.some(r => r.id === initProp)) openDrawer(initProp);
