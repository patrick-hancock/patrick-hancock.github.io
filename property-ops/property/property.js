/* Property Manager View v2 — Deferred Interactive Controller
   Handles: Scope & Notes <dialog>, Community Switcher, Index triage filter & sort,
   WAI-ARIA 4-tab cockpit + URL hash sync, Stacking Plan filters + mobile 1-building picker,
   Rent Roll bounded filter/search, and Slide-Over Unit Inspection Drawer. */
(function () {
  "use strict";

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fmtUsd(v, signed) {
    if (v == null || v === "") return "—";
    var n = Math.round(Number(v));
    if (isNaN(n)) return "—";
    var sign = n < 0 ? "-" : (signed && n > 0 ? "+" : "");
    return sign + "$" + Math.abs(n).toLocaleString("en-US");
  }
  function fmtDays(n) {
    if (n == null || n === "") return "—";
    var v = Number(n);
    return v === 1 ? "1 day" : v + " days";
  }

  /* ------------------------------------------------ Scope & Notes <dialog> */
  function initDialogs() {
    qsa("[data-open-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dlg = document.getElementById(btn.getAttribute("data-open-dialog"));
        if (!dlg) return;
        dlg._opener = btn;
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "open");
      });
    });
    qsa("dialog.ed-dialog").forEach(function (dlg) {
      var closeBtn = qs("[data-close-dialog]", dlg);
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          if (typeof dlg.close === "function") dlg.close();
          else dlg.removeAttribute("open");
        });
      }
      dlg.addEventListener("click", function (e) {
        if (e.target === dlg) {
          if (typeof dlg.close === "function") dlg.close();
          else dlg.removeAttribute("open");
        }
      });
      dlg.addEventListener("close", function () {
        if (dlg._opener && typeof dlg._opener.focus === "function") dlg._opener.focus();
      });
    });
  }

  /* ------------------------------------------------ Community Switcher */
  function initSwitcher() {
    var sel = document.getElementById("pmProp");
    if (!sel) return;
    sel.addEventListener("change", function () {
      if (sel.value) window.location.href = sel.value;
    });
  }

  /* ------------------------------------------------ Index Filter & Sort */
  function initIndexTable() {
    var table = document.getElementById("pmTriageTable");
    if (!table) return;
    var tbody = qs("tbody", table);
    var status = document.getElementById("pmIdxStatus");
    var totRow = qs("tr.tot", tbody);
    var dataRows = qsa("tr[data-cid]", tbody);
    var pills = qsa("[data-idx-filter]");

    function applyFilter(key) {
      var shown = 0;
      dataRows.forEach(function (tr) {
        var tags = (tr.getAttribute("data-tags") || "").split(" ");
        var hit = key === "all" || tags.indexOf(key) !== -1;
        tr.classList.toggle("pm-row-hidden", !hit);
        if (hit) shown += 1;
      });
      if (status) status.textContent = "Showing " + shown + " of " + dataRows.length + " communities";
      pills.forEach(function (p) {
        p.setAttribute("aria-pressed", p.getAttribute("data-idx-filter") === key ? "true" : "false");
      });
    }

    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        applyFilter(p.getAttribute("data-idx-filter"));
      });
    });

    qsa("th button.ed-sort-btn", table).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var th = btn.closest("th");
        var col = Number(btn.getAttribute("data-col"));
        var isNum = btn.getAttribute("data-type") === "num";
        var cur = th.getAttribute("aria-sort");
        var next = cur === "descending" ? "ascending" : "descending";
        qsa("th[aria-sort]", table).forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", next);
        var mult = next === "ascending" ? 1 : -1;
        dataRows.sort(function (a, b) {
          var ca = a.children[col], cb = b.children[col];
          if (isNum) {
            var va = parseFloat(ca.getAttribute("data-sort") || "0");
            var vb = parseFloat(cb.getAttribute("data-sort") || "0");
            if (isNaN(va)) va = -1e9;
            if (isNaN(vb)) vb = -1e9;
            return (va - vb) * mult;
          }
          var sa = (ca.getAttribute("data-sort") || ca.textContent || "").trim().toLowerCase();
          var sb = (cb.getAttribute("data-sort") || cb.textContent || "").trim().toLowerCase();
          return sa < sb ? -mult : (sa > sb ? mult : 0);
        });
        dataRows.forEach(function (tr) { tbody.insertBefore(tr, totRow || null); });
      });
    });
  }

  /* ------------------------------------------------ WAI-ARIA 4-Tab Cockpit */
  var activateTabGlobal = null;
  function initTabs() {
    var tablist = qs('[role="tablist"]');
    if (!tablist) return;
    var tabs = qsa('[role="tab"]', tablist);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });

    function activate(idx, setFocus, pushHash) {
      if (idx < 0 || idx >= tabs.length) return;
      tabs.forEach(function (t, i) {
        var active = i === idx;
        t.setAttribute("aria-selected", active ? "true" : "false");
        t.setAttribute("tabindex", active ? "0" : "-1");
        if (panels[i]) panels[i].hidden = !active;
      });
      if (setFocus) tabs[idx].focus();
      if (pushHash) {
        var key = tabs[idx].getAttribute("data-tab");
        if (key && window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#" + key);
        }
      }
    }

    function activateByKey(key, setFocus, pushHash) {
      var idx = tabs.findIndex(function (t) { return t.getAttribute("data-tab") === key; });
      if (idx !== -1) activate(idx, setFocus, pushHash);
    }

    activateTabGlobal = activateByKey;

    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { activate(i, false, true); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length;
        if (e.key === "ArrowRight") { e.preventDefault(); activate((i + 1) % n, true, true); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); activate((i - 1 + n) % n, true, true); }
        else if (e.key === "Home") { e.preventDefault(); activate(0, true, true); }
        else if (e.key === "End") { e.preventDefault(); activate(n - 1, true, true); }
      });
    });

    qsa("[data-jump-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-jump-tab");
        var bldg = btn.getAttribute("data-jump-bldg");
        activateByKey(key, false, true);
        if (bldg && selectBuildingGlobal) selectBuildingGlobal(bldg);
        var panel = qs('#panel-' + key);
        if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    function syncFromHash() {
      var h = (window.location.hash || "").replace(/^#/, "");
      if (!h) return;
      if (h.indexOf("unit-") === 0) return;
      var alias = {
        standup: "standup", grid: "standup",
        leasing: "leasing", expirations: "leasing", rent: "leasing", exposure: "leasing", renewals: "leasing",
        repairs: "repairs", "open-orders": "repairs", turns: "repairs", buildings: "repairs", walks: "repairs",
        collections: "collections", delinquency: "collections", expenses: "collections"
      };
      if (Object.prototype.hasOwnProperty.call(alias, h)) activateByKey(alias[h], false, false);
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
  }

  /* ------------------------------------------------ Stacking Plan Filters & Mobile Building Picker */
  var selectBuildingGlobal = null;
  function initGrid() {
    var grid = qs(".ugrid");
    if (!grid) return;
    var cells = qsa(".cell[data-unit]", grid);
    var pills = qsa("[data-ufilter]");
    var status = document.getElementById("pmGridStatus");

    function applyUnitFilter(key) {
      var hits = 0;
      cells.forEach(function (el) {
        var st = el.getAttribute("data-status");
        var match = key === "all"
          || (key === "vacant" && (st === "vacant_ready" || st === "vacant_in_turn"))
          || (key === "notice" && el.getAttribute("data-notice") === "1")
          || (key === "turn" && el.getAttribute("data-turn") === "1")
          || (key === "pastdue" && el.getAttribute("data-pd") === "1")
          || (key === "wo" && el.getAttribute("data-wo") === "1");
        if (key === "all") {
          el.classList.remove("is-dim", "is-match");
          hits += 1;
        } else {
          el.classList.toggle("is-match", match);
          el.classList.toggle("is-dim", !match);
          if (match) hits += 1;
        }
      });
      pills.forEach(function (p) {
        p.setAttribute("aria-pressed", p.getAttribute("data-ufilter") === key ? "true" : "false");
      });
      if (status) {
        status.textContent = key === "all"
          ? "Showing all " + cells.length + " units"
          : "Highlighting " + hits + " matching " + (hits === 1 ? "unit" : "units") + " of " + cells.length;
      }
    }

    pills.forEach(function (p) {
      p.addEventListener("click", function () { applyUnitFilter(p.getAttribute("data-ufilter")); });
    });

    var bPills = qsa("[data-bldg-pick]");
    var blocks = qsa(".bblock[data-bldg]", grid);
    function selectBuilding(code) {
      bPills.forEach(function (p) {
        p.setAttribute("aria-pressed", p.getAttribute("data-bldg-pick") === code ? "true" : "false");
      });
      blocks.forEach(function (blk) {
        blk.classList.toggle("is-hidden-mob", blk.getAttribute("data-bldg") !== code);
      });
    }
    selectBuildingGlobal = selectBuilding;
    bPills.forEach(function (p) {
      p.addEventListener("click", function () { selectBuilding(p.getAttribute("data-bldg-pick")); });
    });
  }

  /* ------------------------------------------------ Rent Roll Bounded Filter & Search */
  function initRentTable() {
    var wrap = document.getElementById("pmRentWrap");
    if (!wrap) return;
    var pills = qsa("[data-rent-scope]", wrap);
    var search = document.getElementById("pmRentSearch");
    var moreBtn = document.getElementById("pmRentMore");
    var stat = document.getElementById("pmRentStatus");
    var emptyMsg = document.getElementById("pmRentEmpty");
    var table = document.getElementById("pmRentTable");
    var rows = table ? qsa("tbody tr[data-rscope]", table) : [];
    var scope = "renew90";
    var expanded = false;
    var LIMIT = 10;

    function render() {
      var q = (search ? search.value : "").trim().toLowerCase();
      var matched = [];
      rows.forEach(function (tr) {
        var inScope = scope === "all" || tr.getAttribute("data-rscope") === "both";
        var hit = inScope && (!q || (tr.getAttribute("data-rsearch") || "").indexOf(q) !== -1);
        if (hit) matched.push(tr);
        tr.classList.add("pm-row-hidden");
      });
      var cap = expanded ? matched.length : Math.min(LIMIT, matched.length);
      for (var i = 0; i < cap; i++) matched[i].classList.remove("pm-row-hidden");
      if (table) table.hidden = matched.length === 0;
      if (emptyMsg) {
        emptyMsg.hidden = matched.length > 0;
        if (matched.length === 0) {
          emptyMsg.textContent = q
            ? "No matching units for \"" + search.value.trim() + "\"."
            : emptyMsg.getAttribute(scope === "renew90" ? "data-empty-a" : "data-empty-b");
        }
      }
      if (stat) {
        stat.textContent = matched.length === 0
          ? "0 matching units"
          : "Showing " + cap + " of " + matched.length + " " + (matched.length === 1 ? "unit" : "units");
      }
      if (moreBtn) {
        if (matched.length > LIMIT) {
          moreBtn.hidden = false;
          moreBtn.textContent = expanded ? "Show top " + LIMIT + " only" : "Show all " + matched.length + " units";
        } else {
          moreBtn.hidden = true;
          moreBtn.textContent = "";
        }
      }
      pills.forEach(function (p) {
        p.setAttribute("aria-pressed", p.getAttribute("data-rent-scope") === scope ? "true" : "false");
      });
    }

    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        scope = p.getAttribute("data-rent-scope");
        expanded = false;
        render();
      });
    });
    if (search) search.addEventListener("input", function () { expanded = false; render(); });
    if (moreBtn) moreBtn.addEventListener("click", function () { expanded = !expanded; render(); });
    render();
  }

  /* ------------------------------------------------ Slide-Over Unit Inspection Drawer */
  function initDrawer() {
    var dataEl = document.getElementById("pm-data");
    var drawer = document.getElementById("pmDrawer");
    var backdrop = document.getElementById("pmBackdrop");
    var closeBtn = document.getElementById("pmDrawerClose");
    var titleEl = document.getElementById("pmDrawerTitle");
    var subEl = document.getElementById("pmDrawerSub");
    var bodyEl = document.getElementById("pmDrawerBody");
    if (!dataEl || !drawer || !backdrop || !bodyEl) return;

    var payload;
    try { payload = JSON.parse(dataEl.textContent); } catch (e) { return; }
    var units = payload.units || [];
    var byId = Object.create(null);
    units.forEach(function (u, i) { byId[u.id] = i; });
    var isLihtc = !!payload.lihtc;
    var rentLabel = isLihtc ? "Program ceiling" : "Market rent";
    var gapLabel = isLihtc ? "Gap to ceiling" : "Loss to lease";
    var lastTrigger = null;
    var activeIdx = -1;

    function renderUnit(idx) {
      var u = units[idx];
      if (!u) return;
      activeIdx = idx;
      titleEl.textContent = "Unit " + u.num + " (" + u.id + ")";
      subEl.textContent = "Building " + u.b + " · Floor " + u.fl + " · " + u.ty + " · " + Number(u.sf).toLocaleString("en-US") + " sq ft";

      var badges = [];
      var stTone = u.st === "T" ? "flag" : (u.st === "R" || u.st === "E" ? "note" : "ok");
      badges.push('<span class="ed-tag ' + stTone + '">' + esc(u.stL) + "</span>");
      if (u.ntc) badges.push('<span class="ed-tag flag">On notice (unrented)</span>');
      if (u.trl) badges.push('<span class="ed-tag flag">Turn running long</span>');
      if (u.chr) badges.push('<span class="ed-tag note">Chronic repairs (90d)</span>');

      var leaseOrVac = u.dv ? fmtDays(u.dv) + " vacant" : (u.le || "No lease end");
      var html = '<div class="pm-d-sec"><div class="pm-chip-list">' + badges.join("") + "</div></div>";

      html += '<dl class="ed-dl-grid">'
        + '<div><dt>Building / Floor</dt><dd>Bldg ' + esc(u.b) + " · Fl " + esc(u.fl) + "</dd></div>"
        + '<div><dt>' + (u.dv ? "Vacancy" : "Lease End") + "</dt><dd>" + esc(leaseOrVac) + "</dd></div>"
        + '<div><dt>Open Work Orders</dt><dd>' + esc(u.wo) + "</dd></div>"
        + '<div><dt>Contract Rent</dt><dd>' + esc(fmtUsd(u.cr)) + "</dd></div>"
        + '<div><dt>' + esc(rentLabel) + "</dt><dd>" + esc(fmtUsd(u.mr)) + "</dd></div>"
        + '<div><dt>' + esc(gapLabel) + "</dt><dd>" + esc(u.ltl != null ? fmtUsd(u.ltl, true) : "—") + "</dd></div>"
        + "</dl>";

      if (u.it) {
        html += '<div class="pm-d-sec"><h3>Make-Ready Turn</h3>'
          + "<p>Turn type: <b>" + esc(u.tt || "Standard") + "</b> · Days down: <b>" + esc(fmtDays(u.tdd)) + "</b>"
          + (u.tsd != null ? " (usual: " + esc(fmtDays(u.tsd)) + ")" : "") + ".</p></div>";
      }

      html += '<div class="pm-d-sec"><h3>Open Work Orders (' + (u.oo ? u.oo.length : 0) + ")</h3>";
      if (u.oo && u.oo.length) {
        u.oo.forEach(function (o) {
          var urg = o.pr === "Urgent" || o.pr === "Emergency";
          html += '<div class="pm-d-wo' + (urg ? " urgent" : "") + '">'
            + "<div><b>" + esc(o.id) + "</b> · " + esc(o.cat)
            + ' <span class="ed-tag ' + (urg || o.pt ? "flag" : "") + '">' + esc(o.pr) + (o.pt ? " · Past target" : "") + "</span></div>"
            + '<div class="ed-muted">Opened ' + esc(o.dt) + " (" + esc(fmtDays(o.age)) + ") · " + esc(o.st) + " · Tech " + esc(o.tech) + "</div>"
            + "</div>";
        });
      } else {
        html += '<p class="ed-muted">No open work orders on this unit.</p>';
      }
      html += "</div>";

      html += '<div class="pm-d-sec"><h3>Collections &amp; Ledger</h3>';
      if (u.pd && u.pd !== "0") {
        html += "<p>Past-due group: <b class=\"ed-unf\">" + esc(u.pdL) + "</b> · Days past due: <b>" + esc(fmtDays(u.dpd))
          + "</b> · Ledger balance: <b>" + esc(fmtUsd(u.lb)) + "</b>.</p>"
          + '<p class="fn2">Ledger dollars are scaled to tie to the general ledger and are not comparable with lease rent.</p>';
      } else {
        html += '<p class="ed-muted">Account current (0 days past due).</p>';
      }
      html += "</div>";

      html += '<div class="pm-d-sec"><h3>Resident History (90 Days)</h3>'
        + "<p>Repeat repair calls: <b>" + esc(u.rc) + "</b> · Complaints: <b>" + esc(u.cp) + "</b>"
        + (u.lcd ? " (last: " + esc(u.lcd) + ")" : "") + ".</p></div>";

      var prevIdx = (idx - 1 + units.length) % units.length;
      var nextIdx = (idx + 1) % units.length;
      html += '<div class="pm-d-nav">'
        + '<button type="button" class="ed-btn-quiet" data-d-nav="' + prevIdx + '">&larr; ' + esc(units[prevIdx].num) + "</button>"
        + '<button type="button" class="ed-btn-quiet" data-d-nav="' + nextIdx + '">' + esc(units[nextIdx].num) + " &rarr;</button>"
        + "</div>";

      bodyEl.innerHTML = html;
      qsa("[data-d-nav]", bodyEl).forEach(function (b) {
        b.addEventListener("click", function () { renderUnit(Number(b.getAttribute("data-d-nav"))); });
      });
    }

    function openUnit(uid, trigger) {
      if (!uid || !Object.prototype.hasOwnProperty.call(byId, uid)) return;
      lastTrigger = trigger || document.activeElement;
      renderUnit(byId[uid]);
      backdrop.hidden = false;
      void drawer.offsetWidth;
      backdrop.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      closeBtn.focus();
    }

    function closeDrawer() {
      if (!drawer.classList.contains("open")) return;
      backdrop.classList.remove("open");
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      setTimeout(function () {
        if (!drawer.classList.contains("open")) backdrop.hidden = true;
      }, 220);
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
      activeIdx = -1;
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-unit]");
      if (!btn) return;
      var uid = btn.getAttribute("data-unit");
      if (uid && Object.prototype.hasOwnProperty.call(byId, uid)) {
        e.preventDefault();
        openUnit(uid, btn);
      }
    });

    closeBtn.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        e.preventDefault();
        closeDrawer();
      }
    });

    function checkHashUnit() {
      var h = (window.location.hash || "").replace(/^#/, "");
      if (h.indexOf("unit-") === 0) {
        var uid = h.slice(5);
        if (uid && Object.prototype.hasOwnProperty.call(byId, uid)) openUnit(uid, null);
      }
    }
    checkHashUnit();
    window.addEventListener("hashchange", checkHashUnit);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDialogs();
    initSwitcher();
    initIndexTable();
    initTabs();
    initGrid();
    initRentTable();
    initDrawer();
  });
})();
