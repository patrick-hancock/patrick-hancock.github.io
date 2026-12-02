document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

// every figure comes from the page's data block, written by views/regional/wire_staffing.py from views/data and the staffing record (OI-452)
const ST_DATA = JSON.parse(document.getElementById("staffing-data").textContent);
const META = ST_DATA.meta;
const ST_ROWS = ST_DATA.rows;
const VAC_BY_PROP = ST_DATA.vacByProp;
const ALL_VAC_ROWS = ST_DATA.allVac;
const M_LABELS = META.mLabels;
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

let curFilter = "all", curWin = "1y", sortKey = "wo", sortAsc = false;
let drMode = "prop", drCid = null;

function renderTable() {
  const medWo = curWin === "1y" ? META.medWo1y : META.medWo1q;
  document.getElementById("stMedWo").textContent = medWo.toFixed(1) + " / mo";
  document.getElementById("stMedSub").textContent = curWin === "1y" ? `last ${META.win} months (${META.yearSpan})` : `last quarter (${META.qtrSpan})`;
  document.getElementById("stWoHdr").textContent = `median ${medWo.toFixed(1)}/mo`;

  let rows = ST_ROWS.map(r => ({...r, wo: curWin === "1y" ? r.wo1y : r.wo1q}));
  rows = rows.filter(r => {
    if (curFilter === "open") return r.filled < r.auth;
    if (curFilter === "heavy") return r.upf > META.medUpf || r.wo > medWo;
    return true;
  });
  rows.sort((a, b) => {
    if (sortKey === "name") return sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
    if (sortKey === "filled") {
      const da = (a.auth - a.filled), db = (b.auth - b.filled);
      return sortAsc ? da - db : db - da;
    }
    return sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey];
  });

  document.getElementById("stBody").innerHTML = rows.map(r => {
    const openN = r.auth - r.filled;
    let dots = "";
    for (let i = 0; i < r.filled; i++) dots += '<span class="sdot f" title="Filled seat"></span>';
    for (let i = 0; i < openN; i++) dots += '<span class="sdot o" title="Open seat"></span>';
    const upfW = Math.min(100, r.upf / META.scaleUpf * 100).toFixed(1);
    const woW = Math.min(100, r.wo / META.scaleWo * 100).toFixed(1);
    const upfMed = (META.medUpf / META.scaleUpf * 100).toFixed(1);
    const woMed = (medWo / META.scaleWo * 100).toFixed(1);
    return `<tr class="${r.id === drCid ? "active" : ""}" data-cid="${r.id}">
      <td>
        <div class="comm-cell">
          <div><span class="comm-name">${esc(r.name)}</span><span class="sub">${esc(r.market)} · ${r.units} units</span></div>
          <button type="button" class="plus-btn ${openN > 0 ? "has-flag" : ""}" data-cid="${r.id}" title="Open Vacancy Exposure history" aria-label="Open Vacancy Exposure for ${esc(r.name)}">+</button>
        </div>
      </td>
      <td><span class="seat-dots">${dots}</span> <span class="num" style="margin-left:6px;font-weight:${openN ? 700 : 400};color:${openN ? "var(--flag-text)" : "var(--ink-2)"}">${r.filled}/${r.auth}</span></td>
      <td>${openN ? `<span class="tag flag">${esc(r.openRole)} (${r.monthsOpen}m)</span>` : `<span style="color:var(--ink-2)">Fully staffed</span>`}</td>
      <td class="num">${r.vacMonths12 ? `<b>${r.vacMonths12}</b> mo` : `<span style="color:var(--ink-2)">0</span>`}</td>
      <td class="num">
        <div class="ibar-wrap">
          <div class="ibar-trk"><div class="ibar-fill ${r.upf > META.medUpf ? "hi" : ""}" style="width:${upfW}%"></div><div class="ibar-med" style="left:${upfMed}%"></div></div>
          <span class="ibar-val">${r.upf.toFixed(1)}</span>
        </div>
      </td>
      <td class="num">
        <div class="ibar-wrap">
          <div class="ibar-trk"><div class="ibar-fill ${r.wo > medWo ? "hi" : ""}" style="width:${woW}%"></div><div class="ibar-med" style="left:${woMed}%"></div></div>
          <span class="ibar-val">${r.wo.toFixed(1)}</span>
        </div>
      </td>
    </tr>`;
  }).join("");

  document.querySelectorAll("#stBody .plus-btn").forEach(btn => {
    btn.addEventListener("click", () => openVacDrawer("prop", btn.dataset.cid));
  });
}

document.querySelectorAll("#stFilterPills .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    curFilter = btn.dataset.f;
    document.querySelectorAll("#stFilterPills .pill").forEach(b => { b.classList.toggle("active", b===btn); b.setAttribute("aria-pressed", b===btn?"true":"false"); });
    renderTable();
  });
});
document.querySelectorAll("#stWinPills .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    curWin = btn.dataset.w;
    document.querySelectorAll("#stWinPills .pill").forEach(b => { b.classList.toggle("active", b===btn); b.setAttribute("aria-pressed", b===btn?"true":"false"); });
    renderTable();
  });
});
document.querySelectorAll("#stTable thead th[data-sort]").forEach(th => {
  th.querySelector("button").addEventListener("click", () => {
    const k = th.dataset.sort;
    if (sortKey === k) sortAsc = !sortAsc; else { sortKey = k; sortAsc = (k === "name"); }
    document.querySelectorAll("#stTable thead th[data-sort]").forEach(t => t.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", sortAsc ? "ascending" : "descending");
    renderTable();
  });
});

// Vacancy Exposure Side Panel (per-property OR all 14 in one go)
const drawer = document.getElementById("stDrawer");
const backdrop = document.getElementById("stBackdrop");
document.getElementById("openAllVac").addEventListener("click", () => openVacDrawer("all", drCid || ST_ROWS[0].id));

function openVacDrawer(mode, cid) {
  drMode = mode;
  if (cid) drCid = cid;
  renderTable();
  renderDrawer();
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  backdrop.classList.add("open");
}

function renderDrawer() {
  const prop = ST_ROWS.find(r => r.id === drCid) || ST_ROWS[0];
  const isAll = drMode === "all";
  document.getElementById("stDrTitle").textContent = isAll ? `Vacancy Exposure — All ${META.n} Communities` : `Vacancy Exposure — ${prop.name}`;
  document.getElementById("stDrSub").textContent = isAll
    ? `Every role with an open month between ${META.yearSpan.replace(" to ", " and ")}`
    : `${prop.market} · ${prop.filled} of ${prop.auth} seats filled in ${META.monthShort} · ${prop.vacMonths12} vacant seat-months (${META.win}m)`;

  const rows = isAll ? ALL_VAC_ROWS : VAC_BY_PROP[prop.id].roles;
  const thead = `<tr><th>${isAll ? "Community &amp; Role" : "Authorized Role"}</th>` + M_LABELS.map(l => `<th>${l}</th>`).join("") + `<th>Mos.</th></tr>`;
  const tbody = rows.map(r => {
    const label = isAll ? `<b>${esc(r.name)}</b><span class="sub">${esc(r.role)}</span>` : `<b>${esc(r.role)}</b><span class="sub">${esc(r.dept)}</span>`;
    const cells = r.cells.map(c => {
      const cls = ["vcell", c.v ? (c.now ? "now" : "v") : ""].filter(Boolean).join(" ");
      const tip = `${r.name} · ${r.role} · ${c.m}: ${c.v ? (c.now ? `Open (still open ${META.mon3})` : "Vacant") : "Filled"}`;
      return `<td><span class="${cls}" title="${esc(tip)}"></span></td>`;
    }).join("");
    return `<tr><td>${label}</td>${cells}<td class="num"><b>${r.vacMonths}</b></td></tr>`;
  }).join("");

  document.getElementById("stDrBody").innerHTML = `
    <div class="toolbar" style="margin-bottom:12px">
      <div class="pills">
        <button type="button" class="pill ${!isAll ? "active" : ""}" onclick="openVacDrawer('prop','${prop.id}')">This Property (${esc(prop.name)})</button>
        <button type="button" class="pill ${isAll ? "active" : ""}" onclick="openVacDrawer('all','${prop.id}')">All ${META.n} Properties (${ALL_VAC_ROWS.length} rows)</button>
      </div>
    </div>
    <ul class="legend-row" style="margin-bottom:10px">
      <li><span class="vcell"></span>Filled</li>
      <li><span class="vcell v"></span>Vacant that month</li>
      <li><span class="vcell now"></span>Vacant &amp; still open in ${META.mon3}</li>
    </ul>
    <div class="tw"><table class="vm"><thead>${thead}</thead><tbody>${tbody}</tbody></table></div>
  `;
}

function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("open");
  drCid = null;
  renderTable();
}
document.getElementById("stDrClose").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

renderTable();
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && ST_ROWS.some(r => r.id === initProp)) openVacDrawer("prop", initProp);
