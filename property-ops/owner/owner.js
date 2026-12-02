/* Owner View v2 — Zero-Dependency Deferred Interactive Controller
   Handles: Scope & Notes <dialog>, Prototype-safe Slide-Over JS Drawer (.ed-drawer),
   Period Switcher (Q3 2026 / Trailing 12M / Oct 2026) on index.html & assets.html,
   Revenue Leakage (% GPR vs $ Leakage) toggle on index.html,
   Table filter pills & sorting across index/debt/assets/capital,
   WAI-ARIA 2-tab switcher on capital.html. */
(function () {
  "use strict";

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ------------------------------------------------ Scope & Notes <dialog> */
  function initDialogs() {
    qsa("[data-open-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-open-dialog");
        var dlg = id ? document.getElementById(id) : null;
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

  /* ------------------------------------------------ Prototype-Safe Single Slide-Over Drawer */
  function initDrawer() {
    var drawer = document.getElementById("owDrawer");
    var backdrop = document.getElementById("owBackdrop");
    var closeBtn = document.getElementById("owDrawerClose");
    var titleEl = document.getElementById("owDrawerTitle");
    var subEl = document.getElementById("owDrawerSub");
    var bodyEl = document.getElementById("owDrawerBody");
    if (!drawer || !backdrop || !closeBtn || !bodyEl) return;

    var registry = Object.create(null);
    qsa("template[data-drawer-key]").forEach(function (tpl) {
      var k = tpl.getAttribute("data-drawer-key");
      if (k) registry[k] = tpl;
    });

    var lastTrigger = null;

    function openByKey(key, trigger) {
      if (!key || !Object.prototype.hasOwnProperty.call(registry, key)) return false;
      var tpl = registry[key];
      if (!tpl || tpl.tagName !== "TEMPLATE") return false;
      lastTrigger = trigger || document.activeElement;
      if (titleEl) titleEl.textContent = tpl.getAttribute("data-drawer-title") || "Detail";
      if (subEl) subEl.textContent = tpl.getAttribute("data-drawer-sub") || "";
      bodyEl.innerHTML = "";
      bodyEl.appendChild(document.importNode(tpl.content, true));
      backdrop.hidden = false;
      void drawer.offsetWidth;
      backdrop.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      closeBtn.focus();
      return true;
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
      lastTrigger = null;
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open-drawer]");
      if (!btn) return;
      var key = btn.getAttribute("data-open-drawer");
      if (key && Object.prototype.hasOwnProperty.call(registry, key)) {
        e.preventDefault();
        openByKey(key, btn);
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

    function checkHashDrawer() {
      var h = (window.location.hash || "").replace(/^#/, "");
      if (!h) return;
      if (Object.prototype.hasOwnProperty.call(registry, h)) {
        openByKey(h, null);
      }
    }
    checkHashDrawer();
    window.addEventListener("hashchange", checkHashDrawer);
  }

  /* ------------------------------------------------ Period Switcher (Q3 / T12 / Oct) */
  function initPeriodSwitcher() {
    var btns = qsa("[data-period-btn]");
    if (!btns.length) return;

    function updateVarianceSvg(period) {
      var svg = document.getElementById("owVarSvg");
      if (!svg) return;
      var lo = parseFloat(svg.getAttribute("data-lo-" + period) || "-100000");
      var hi = parseFloat(svg.getAttribute("data-hi-" + period) || "20000");
      var x0 = parseFloat(svg.getAttribute("data-x0") || "168");
      var x1 = parseFloat(svg.getAttribute("data-x1") || "456");
      var span = (hi - lo) || 1;
      function sx(v) { return x0 + ((v - lo) / span) * (x1 - x0); }
      var z = sx(0);
      var zLine = qs("line.zero", svg);
      if (zLine) {
        zLine.setAttribute("x1", z.toFixed(1));
        zLine.setAttribute("x2", z.toFixed(1));
      }
      var zLbl = qs("[data-zero-lbl]", svg);
      if (zLbl) zLbl.setAttribute("x", z.toFixed(1));

      var rows = qsa("g.ow-wf-row", svg);
      rows.sort(function (a, b) {
        return parseFloat(a.getAttribute("data-v-" + period) || "0") - parseFloat(b.getAttribute("data-v-" + period) || "0");
      });
      var top = parseFloat(svg.getAttribute("data-top") || "24");
      var rh = parseFloat(svg.getAttribute("data-rh") || "26");
      rows.forEach(function (g, i) {
        var val = parseFloat(g.getAttribute("data-v-" + period) || "0");
        var lbl = g.getAttribute("data-lbl-" + period) || "";
        var y = top + i * rh;
        var rect = qs("rect.mk", g);
        var rl = qs("text.rl", g);
        var ml = qs("text.ml", g);
        var vx = sx(val);
        var bx = Math.min(z, vx);
        var bw = Math.max(Math.abs(vx - z), 2.5);
        if (rl) rl.setAttribute("y", (y + 15).toFixed(1));
        if (rect) {
          rect.setAttribute("x", bx.toFixed(1));
          rect.setAttribute("y", (y + 4).toFixed(1));
          rect.setAttribute("width", bw.toFixed(1));
          rect.setAttribute("class", val < 0 ? "mk flag" : "mk ok");
        }
        if (ml) {
          ml.textContent = lbl;
          ml.setAttribute("y", (y + 15).toFixed(1));
          if (val < 0) {
            ml.setAttribute("x", (bx + bw + 6).toFixed(1));
            ml.setAttribute("text-anchor", "start");
          } else {
            ml.setAttribute("x", (bx + bw + 6).toFixed(1));
            ml.setAttribute("text-anchor", "start");
          }
        }
      });

      var pill = document.getElementById("owVarSummary");
      if (pill) {
        var txt = pill.getAttribute("data-p-" + period);
        if (txt != null) pill.textContent = txt;
      }
    }

    function applyPeriod(period) {
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-period-btn") === period ? "true" : "false");
      });

      qsa("[data-p-" + period + "]").forEach(function (el) {
        var val = el.getAttribute("data-p-" + period);
        if (val != null) {
          if (el.getAttribute("data-p-html") === "1") el.innerHTML = val;
          else el.textContent = val;
        }
        var tone = el.getAttribute("data-tone-" + period);
        if (tone !== null) {
          el.classList.remove("cell-flag", "cell-ok", "cell-note", "ed-fav", "ed-unf");
          if (tone) tone.split(" ").forEach(function (c) { if (c) el.classList.add(c); });
        }
        var tagCls = el.getAttribute("data-tag-" + period);
        if (tagCls !== null) {
          el.className = "ed-tag" + (tagCls ? " " + tagCls : "");
        }
      });

      qsa("[data-kpi-flag-" + period + "]").forEach(function (tile) {
        var f = tile.getAttribute("data-kpi-flag-" + period);
        tile.classList.toggle("flag", f === "1");
        tile.classList.toggle("good", f === "good");
      });

      // Update sort & filter tags on assets table when period changes
      var assetTable = document.getElementById("owAssetTable");
      if (assetTable) {
        qsa("tbody tr[data-cid]", assetTable).forEach(function (tr) {
          var tags = tr.getAttribute("data-tags-" + period);
          if (tags != null) tr.setAttribute("data-tags", tags);
          var svUsd = tr.getAttribute("data-sort-usd-" + period);
          var svPct = tr.getAttribute("data-sort-pct-" + period);
          if (svUsd != null) tr.setAttribute("data-sort-usd", svUsd);
          if (svPct != null) tr.setAttribute("data-sort-pct", svPct);
        });
        assetTable.dispatchEvent(new CustomEvent("ow-period-changed"));
      }

      var entityTable = document.getElementById("owEntityTable");
      if (entityTable) {
        qsa("tbody tr[data-oid]", entityTable).forEach(function (tr) {
          var tags = tr.getAttribute("data-tags-" + period);
          if (tags != null) tr.setAttribute("data-tags", tags);
        });
        entityTable.dispatchEvent(new CustomEvent("ow-period-changed"));
      }

      updateVarianceSvg(period);
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        applyPeriod(b.getAttribute("data-period-btn"));
      });
    });
  }

  /* ------------------------------------------------ Revenue Leakage Toggle (% GPR vs $ Leakage) */
  function initLeakToggle() {
    var svg = document.getElementById("owLeakSvg");
    var btns = qsa("[data-leak-mode]");
    if (!svg || !btns.length) return;
    var subEl = document.getElementById("owLeakSub");

    function applyMode(mode) {
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-leak-mode") === mode ? "true" : "false");
      });
      var x0 = parseFloat(svg.getAttribute("data-x0") || "158");
      var x1 = parseFloat(svg.getAttribute("data-x1") || "438");
      var maxV = parseFloat(svg.getAttribute("data-max-" + mode) || "14");
      var top = parseFloat(svg.getAttribute("data-top") || "22");
      var rh = parseFloat(svg.getAttribute("data-rh") || "20");
      var pw = x1 - x0;
      var rows = qsa("g.ow-leak-row", svg);
      rows.sort(function (a, b) {
        return parseFloat(b.getAttribute("data-tot-" + mode) || "0") - parseFloat(a.getAttribute("data-tot-" + mode) || "0");
      });
      rows.forEach(function (g, i) {
        var y = top + i * rh;
        var vac = parseFloat(g.getAttribute("data-vac-" + mode) || "0");
        var con = parseFloat(g.getAttribute("data-con-" + mode) || "0");
        var bud = parseFloat(g.getAttribute("data-bud-" + mode) || "0");
        var lbl = g.getAttribute("data-lbl-" + mode) || "";
        var wVac = Math.max((vac / maxV) * pw, vac > 0 ? 1.5 : 0);
        var wCon = Math.max((con / maxV) * pw, con > 0 ? 1.5 : 0);

        var rl = qs("text.rl", g);
        var rVac = qs("rect.mk", g);
        var rCon = qs("rect.seg-con", g);
        var lBud = qs("line.bud-tick", g);
        var ml = qs("text.ml", g);

        if (rl) rl.setAttribute("y", (y + 12).toFixed(1));
        if (rVac) {
          rVac.setAttribute("x", x0.toFixed(1));
          rVac.setAttribute("y", (y + 2).toFixed(1));
          rVac.setAttribute("width", wVac.toFixed(1));
        }
        if (rCon) {
          rCon.setAttribute("x", (x0 + wVac).toFixed(1));
          rCon.setAttribute("y", (y + 2).toFixed(1));
          rCon.setAttribute("width", wCon.toFixed(1));
        }
        if (lBud) {
          if (bud > 0) {
            var bx = x0 + Math.min(bud / maxV, 1) * pw;
            lBud.setAttribute("x1", bx.toFixed(1));
            lBud.setAttribute("x2", bx.toFixed(1));
            lBud.setAttribute("y1", (y).toFixed(1));
            lBud.setAttribute("y2", (y + 15).toFixed(1));
            lBud.style.display = "";
          } else {
            lBud.style.display = "none";
          }
        }
        if (ml) {
          ml.textContent = lbl;
          ml.setAttribute("x", (x1 + 8).toFixed(1));
          ml.setAttribute("y", (y + 12).toFixed(1));
        }
      });

      if (subEl) {
        var txt = subEl.getAttribute("data-sub-" + mode);
        if (txt != null) subEl.textContent = txt;
      }
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        applyMode(b.getAttribute("data-leak-mode"));
      });
    });
  }

  /* ------------------------------------------------ Generic Filter & Sort Tables */
  function initFilterTables() {
    qsa("[data-filter-table]").forEach(function (bar) {
      var tid = bar.getAttribute("data-filter-table");
      var table = tid ? document.getElementById(tid) : null;
      if (!table) return;
      var tbody = qs("tbody", table);
      var totRow = qs("tr.tot", tbody);
      var pills = qsa("[data-tbl-filter]", bar);
      var sortBtns = qsa("[data-tbl-sort]", bar);
      var status = qs("[data-filter-status]", bar);
      var noun = bar.getAttribute("data-filter-noun") || "rows";
      var curFilter = "all";
      var curSort = bar.getAttribute("data-default-sort") || "";

      function apply() {
        var rows = qsa("tr[data-tags]", tbody);
        if (curSort) {
          rows.sort(function (a, b) {
            var va = parseFloat(a.getAttribute("data-sort-" + curSort) || "0");
            var vb = parseFloat(b.getAttribute("data-sort-" + curSort) || "0");
            return va - vb;
          });
          rows.forEach(function (tr) { tbody.insertBefore(tr, totRow || null); });
        }
        var shown = 0;
        rows.forEach(function (tr) {
          var tags = (tr.getAttribute("data-tags") || "").split(" ");
          var hit = curFilter === "all" || tags.indexOf(curFilter) !== -1;
          tr.classList.toggle("ow-row-hidden", !hit);
          if (hit) shown += 1;
        });
        if (status) status.textContent = "Showing " + shown + " of " + rows.length + " " + noun;
        pills.forEach(function (p) {
          p.setAttribute("aria-pressed", p.getAttribute("data-tbl-filter") === curFilter ? "true" : "false");
        });
        sortBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-tbl-sort") === curSort ? "true" : "false");
        });
      }

      pills.forEach(function (p) {
        p.addEventListener("click", function () {
          curFilter = p.getAttribute("data-tbl-filter");
          apply();
        });
      });
      sortBtns.forEach(function (b) {
        b.addEventListener("click", function () {
          curSort = b.getAttribute("data-tbl-sort");
          apply();
        });
      });
      table.addEventListener("ow-period-changed", apply);
    });
  }

  /* ------------------------------------------------ WAI-ARIA 2-Tab Switcher (capital.html) */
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

    function syncHash() {
      var h = (window.location.hash || "").replace(/^#/, "");
      if (!h) return;
      var idx = tabs.findIndex(function (t) { return t.getAttribute("data-tab") === h; });
      if (idx !== -1) activate(idx, false, false);
    }
    syncHash();
    window.addEventListener("hashchange", syncHash);
  }

  /* ------------------------------------------------ Bounded Filterable 71-Project CapEx Ledger */
  function initCapexTable() {
    var wrap = document.getElementById("owCapexWrap");
    if (!wrap) return;
    var table = document.getElementById("owCapexTable");
    var rows = table ? qsa("tbody tr[data-cap-tags]", table) : [];
    var pills = qsa("[data-cap-filter]", wrap);
    var commSel = document.getElementById("owCapexComm");
    var moreBtn = document.getElementById("owCapexMore");
    var status = document.getElementById("owCapexStatus");
    var curFilter = "all";
    var expanded = false;
    var LIMIT = 12;

    function render() {
      var comm = commSel ? commSel.value : "all";
      var matched = [];
      rows.forEach(function (tr) {
        var tags = (tr.getAttribute("data-cap-tags") || "").split(" ");
        var hitTag = curFilter === "all" || tags.indexOf(curFilter) !== -1;
        var hitComm = comm === "all" || tr.getAttribute("data-cid") === comm;
        tr.classList.add("ow-row-hidden");
        if (hitTag && hitComm) matched.push(tr);
      });
      var cap = expanded ? matched.length : Math.min(LIMIT, matched.length);
      for (var i = 0; i < cap; i++) matched[i].classList.remove("ow-row-hidden");
      if (status) {
        status.textContent = "Showing " + cap + " of " + matched.length + " matching projects (71 total)";
      }
      if (moreBtn) {
        if (matched.length > LIMIT) {
          moreBtn.hidden = false;
          moreBtn.textContent = expanded ? "Show top " + LIMIT + " only" : "Show all " + matched.length + " projects";
        } else {
          moreBtn.hidden = true;
        }
      }
      pills.forEach(function (p) {
        p.setAttribute("aria-pressed", p.getAttribute("data-cap-filter") === curFilter ? "true" : "false");
      });
    }

    pills.forEach(function (p) {
      p.addEventListener("click", function () {
        curFilter = p.getAttribute("data-cap-filter");
        expanded = false;
        render();
      });
    });
    if (commSel) commSel.addEventListener("change", function () { expanded = false; render(); });
    if (moreBtn) moreBtn.addEventListener("click", function () { expanded = !expanded; render(); });
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDialogs();
    initDrawer();
    initPeriodSwitcher();
    initLeakToggle();
    initFilterTables();
    initTabs();
    initCapexTable();
  });
})();
