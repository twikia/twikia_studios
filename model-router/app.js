(() => {
  const DATA = window.MODEL_ROUTER_DATA;
  if (!DATA) return;

  const EFFORT_ORDER = { standard: 1, low: 1, medium: 2, fast: 3, high: 3, xhigh: 4, max: 5 };
  const Y_LABELS = {
    fit: "Task Fit Score",
    intelligence: "AA Intelligence Index",
    terminalBench: "Terminal-Bench 4.1 (%)",
    frontierCode: "FrontierCode 2.0 (%)",
    videoVision: "Video / Vision Score",
    reliability: "Reliability Score"
  };
  const BENCH_INFO = {
    fit: "Heuristic weighted blend of benchmarks for the selected task (trust-me-bro composite).",
    intelligence: "Artificial Analysis Intelligence Index v5.1 (0–100). Published composite across reasoning, coding, and knowledge.",
    terminalBench: "Terminal-Bench 4.1 (%) — real CLI, build, and agentic debugging tasks. Composer & Grok mapped from TB 2.x/4.0 (est.).",
    frontierCode: "FrontierCode-AA 2.0 (%) — real open-source repo PR mergeability. Unlisted tiers interpolated (est.).",
    videoVision: "Composite Video / MMMU / GUI perception score (trust-me-bro blend: rewards native video in Video mode).",
    reliability: "Composite consistency, low-hallucination & tool-use reliability (trust-me-bro estimate, 0–100).",
    harnessCost: "Effective cost in your harness: Est. API $/Task × pool multiplier (est. — e.g., Composer 0.25x, Helium 0.5x, Opus Cursor 2.8x).",
    costPerTask: "Estimated raw API USD per typical multi-step agent task at that thinking level.",
    blended: "Weighted 3:1 input:output token list price per 1M tokens.",
    latencySec: "Estimated wall-clock seconds to complete a typical multi-step task (est.)."
  };
  const TASK_DEFAULT_Y = {
    coding: "terminalBench",
    video: "videoVision",
    writing: "intelligence",
    testing: "reliability"
  };
  const X_LABELS = {
    harnessCost: "Effective Harness Cost / Task (USD, log)",
    costPerTask: "API Cost / Task (USD, log)",
    blended: "Blended $/1M Tokens (3:1 in:out, log)",
    latencySec: "Est. Wall-Time / Task (s)"
  };

  const state = {
    task: "coding",
    planMode: false,
    platform: "all",
    priority: 62, // 0 = cheapest, 100 = max quality
    yMetric: "intelligence",
    xMetric: "harnessCost",
    effort: "auto",
    tier: "pro",
    pinned: new Set(),
    hoveredModel: null,
    sortKey: "harnessCost",
    sortDir: "asc"
  };

  // URL param support (?task=video&plan=1)
  const params = new URLSearchParams(location.search);
  if (params.get("task") && DATA.tasks.some((t) => t.id === params.get("task"))) {
    state.task = params.get("task");
  }
  if (params.get("plan") === "1") state.planMode = true;

  const $ = (id) => document.getElementById(id);
  const svgNS = "http://www.w3.org/2000/svg";
  const tooltip = $("mr-tooltip");

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }

  function getTask() {
    return DATA.tasks.find((t) => t.id === state.task) || DATA.tasks[0];
  }

  function getBlendedPrice(model, effort) {
    const [pIn, pOut] = effort.priceOverride || [model.priceIn, model.priceOut];
    return (pIn * 3 + pOut) / 4;
  }

  function getInOutPrice(model, effort) {
    return effort.priceOverride || [model.priceIn, model.priceOut];
  }

  function computeFit(model, effort) {
    const task = getTask();
    const w = state.planMode ? task.planWeights : task.weights;
    // Slight bonus for native video in Video mode; normalize intelligence (~34-65) & coding benches (~24-71) to 0-100 scale
    const intelNorm = Math.max(0, Math.min(100, ((effort.intelligence - 25) / 45) * 100));
    const tbNorm = Math.max(0, Math.min(100, (effort.terminalBench / 75) * 100));
    const fcNorm = Math.max(0, Math.min(100, (effort.frontierCode / 60) * 100));
    let visNorm = effort.videoVision;
    if (state.task === "video") {
      if (model.videoMode === "native") visNorm = Math.min(100, visNorm + 6);
      else if (model.videoMode === "none") visNorm = Math.max(0, visNorm - 10);
    }
    if (state.task === "writing") {
      visNorm = effort.writing; // use writing score on that slot when viewing Writing
    }
    if (state.task === "testing") {
      visNorm = effort.videoVision * 0.55 + model.baseScores.guiUse * 0.45;
    }

    let raw =
      intelNorm * w.intelligence +
      tbNorm * w.terminalBench +
      fcNorm * w.frontierCode +
      visNorm * w.videoVision +
      effort.reliability * w.reliability;

    if (state.task === "writing") {
      raw = raw * 0.55 + effort.writing * 0.45;
    }
    return Math.round(raw * 10) / 10;
  }

  function getUtility(pt) {
    // priority 0 -> heavily favors low cost; priority 100 -> pure fit score
    const q = state.priority / 100;
    const qualityPart = pt.fit * (0.42 + q * 0.72);
    const logCost = Math.log10(Math.max(0.05, pt.costPerTask)); // ~ -1.3 to +0.96
    const costPenalty = ((logCost + 1.3) / 2.3) * 32 * (1 - q);
    return qualityPart - costPenalty;
  }

  function getValueRatio(pt) {
    // Smooth value metric: rewards strong fit without over-rewarding ultra-weak cheap options
    const adjusted = Math.pow(Math.max(10, pt.fit) / 100, 2.2);
    return adjusted / Math.pow(Math.max(0.06, pt.costPerTask), 0.42);
  }

  function visibleModels() {
    if (state.platform === "all") return DATA.models;
    return DATA.models.filter((m) => m.platforms.includes(state.platform));
  }

  function getHarnessInfo(model) {
    const targetPid = state.platform !== "all" && model.platforms.includes(state.platform)
      ? state.platform
      : model.platforms[0];
    const bill = (model.platformBilling && model.platformBilling[targetPid]) || { poolMultiplier: 1, mode: "API" };
    return { pid: targetPid, platform: DATA.platforms[targetPid], bill };
  }

  function buildPoints(models) {
    const pts = [];
    for (const model of models) {
      const h = getHarnessInfo(model);
      for (const eff of model.efforts) {
        const fit = computeFit(model, eff);
        const harnessCost = Math.round(eff.costPerTask * h.bill.poolMultiplier * 100) / 100;
        const pt = {
          model,
          effort: eff,
          fit,
          intelligence: eff.intelligence,
          terminalBench: eff.terminalBench,
          frontierCode: eff.frontierCode,
          videoVision: state.task === "writing" ? eff.writing : eff.videoVision,
          reliability: eff.reliability,
          costPerTask: eff.costPerTask,
          harnessCost,
          harnessLabel: h.platform.label,
          harnessMult: h.bill.poolMultiplier,
          harnessMode: h.bill.mode,
          blended: getBlendedPrice(model, eff),
          latencySec: eff.latencySec
        };
        pt.utility = getUtility(pt);
        pt.value = getValueRatio(pt);
        pts.push(pt);
      }
    }
    return pts;
  }

  function pickEffortForModel(model, pts) {
    const mine = pts.filter((p) => p.model.id === model.id);
    if (!mine.length) return null;
    if (state.effort === "auto") {
      return mine.slice().sort((a, b) => b.utility - a.utility)[0];
    }
    const targetRank = EFFORT_ORDER[state.effort] || 3;
    return mine.slice().sort((a, b) => {
      const da = Math.abs((EFFORT_ORDER[a.effort.level] || 3) - targetRank);
      const db = Math.abs((EFFORT_ORDER[b.effort.level] || 3) - targetRank);
      if (da !== db) return da - db;
      return b.fit - a.fit;
    })[0];
  }

  function computePareto(pts, xKey, yKey) {
    const sorted = pts.slice().sort((a, b) => a[xKey] - b[xKey] || b[yKey] - a[yKey]);
    const frontier = [];
    let bestY = -Infinity;
    for (const p of sorted) {
      if (p[yKey] > bestY) {
        frontier.push(p);
        bestY = p[yKey];
      }
    }
    return frontier;
  }

  function fmtMoney(v) {
    return v < 1 ? `$${v.toFixed(2)}` : `$${v.toFixed(2)}`;
  }

  function fmtTime(sec) {
    return sec >= 120 ? `${(sec / 60).toFixed(1)}m` : `${sec}s`;
  }

  // ---------- Render Controls ----------
  function initStaticControls() {
    $("mr-updated").textContent = `Updated ${DATA.meta.updated}`;

    const taskWrap = $("mr-task-tabs");
    taskWrap.innerHTML = "";
    DATA.tasks.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = t.label;
      btn.title = t.short;
      btn.dataset.task = t.id;
      btn.classList.toggle("is-active", t.id === state.task);
      btn.addEventListener("click", () => {
        state.task = t.id;
        state.yMetric = TASK_DEFAULT_Y[t.id] || "intelligence";
        $("mr-y-metric").value = state.yMetric;
        syncActiveButtons();
        render();
      });
      taskWrap.appendChild(btn);
    });

    const platWrap = $("mr-platform-tabs");
    platWrap.innerHTML = "";
    [
      { id: "all", label: "All" },
      { id: "antigravity", label: "Antigravity" },
      { id: "cursor", label: "Cursor" },
      { id: "codex", label: "Codex" }
    ].forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = p.label;
      btn.dataset.platform = p.id;
      btn.classList.toggle("is-active", p.id === state.platform);
      btn.addEventListener("click", () => {
        state.platform = p.id;
        syncActiveButtons();
        render();
      });
      platWrap.appendChild(btn);
    });

    const planBtn = $("mr-plan-toggle");
    planBtn.classList.toggle("is-on", state.planMode);
    planBtn.setAttribute("aria-pressed", String(state.planMode));
    planBtn.addEventListener("click", () => {
      state.planMode = !state.planMode;
      planBtn.classList.toggle("is-on", state.planMode);
      planBtn.setAttribute("aria-pressed", String(state.planMode));
      render();
    });

    $("mr-priority").addEventListener("input", (e) => {
      state.priority = Number(e.target.value);
      render();
    });

    $("mr-y-metric").addEventListener("change", (e) => {
      state.yMetric = e.target.value;
      render();
    });

    $("mr-x-metric").addEventListener("change", (e) => {
      state.xMetric = e.target.value;
      render();
    });

    $("mr-reset-pins").addEventListener("click", () => {
      state.pinned.clear();
      render();
    });

    $("mr-effort-tabs").querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.effort = btn.dataset.effort;
        syncActiveButtons();
        render();
      });
    });

    $("mr-tier-tabs").querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tier = btn.dataset.tier;
        syncActiveButtons();
        render();
      });
    });

    $("mr-table").querySelectorAll("th[data-sort]").forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sort;
        if (state.sortKey === key) {
          state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
        } else {
          state.sortKey = key;
          state.sortDir = key === "name" || key === "costPerTask" || key === "harnessCost" || key === "priceIn" ? "asc" : "desc";
        }
        render();
      });
    });
  }

  function syncActiveButtons() {
    $("mr-task-tabs").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.task === state.task)
    );
    $("mr-platform-tabs").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.platform === state.platform)
    );
    $("mr-effort-tabs").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.effort === state.effort)
    );
    $("mr-tier-tabs").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.tier === state.tier)
    );
  }

  function togglePin(modelId) {
    if (state.pinned.has(modelId)) state.pinned.delete(modelId);
    else state.pinned.add(modelId);
    render();
  }

  // ---------- Render Verdict Strip ----------
  function renderVerdicts(pts) {
    const task = getTask();
    const sortedUtil = pts.slice().sort((a, b) => b.utility - a.utility);
    const top = sortedUtil[0];
    const valuePick = pts
      .filter((p) => p.fit >= Math.max(45, top.fit - 22))
      .sort((a, b) => b.value - a.value)[0] || top;
    const alt = valuePick.model.id === top.model.id && valuePick.effort.level === top.effort.level
      ? sortedUtil.find((p) => p.model.id !== top.model.id) || valuePick
      : valuePick;

    const topPlat = top.model.platforms.map((id) => DATA.platforms[id].label).join(" / ");
    const altPlat = alt.model.platforms.map((id) => DATA.platforms[id].label).join(" / ");

    $("mr-verdicts").innerHTML = `
      <div class="mr-verdict is-top">
        <div class="mr-verdict-kicker">
          <span>${state.planMode ? "Plan Mode #1 Pick" : "Recommended Pick"}</span>
          <span>${topPlat}</span>
        </div>
        <div class="mr-verdict-main">
          <span class="mr-verdict-name" style="color:${top.model.color}">${top.model.name}</span>
          <span class="mr-verdict-effort">${top.effort.label}</span>
          <span class="mr-verdict-stat">${top.fit.toFixed(1)} fit · ${fmtMoney(top.costPerTask)}</span>
        </div>
        <div class="mr-verdict-sub">${top.model.videoLabel} · TB ${top.terminalBench.toFixed(0)}% · Rel ${top.reliability} · ${top.model.speedTps} tok/s</div>
      </div>

      <div class="mr-verdict is-value">
        <div class="mr-verdict-kicker">
          <span>Best Value / Efficiency</span>
          <span>${altPlat}</span>
        </div>
        <div class="mr-verdict-main">
          <span class="mr-verdict-name" style="color:${alt.model.color}">${alt.model.name}</span>
          <span class="mr-verdict-effort">${alt.effort.label}</span>
          <span class="mr-verdict-stat">${alt.fit.toFixed(1)} fit · ${fmtMoney(alt.costPerTask)}</span>
        </div>
        <div class="mr-verdict-sub">${alt.model.summary}</div>
      </div>

      <div class="mr-verdict is-pair">
        <div class="mr-verdict-kicker">
          <span>Workflow Split (${task.label})</span>
          <span>${state.planMode ? "Plan → Exec" : "Tip"}</span>
        </div>
        <div class="mr-verdict-main">
          <span class="mr-verdict-name" style="font-size:0.96rem;color:#fde68a">${task.planPair.planner}</span>
          <span style="color:#64748b">→</span>
          <span class="mr-verdict-effort">${task.planPair.executor}</span>
        </div>
        <div class="mr-verdict-sub">${task.planPair.tip}</div>
      </div>
    `;
  }

  // ---------- Render Pareto Scatter Plot ----------
  function renderScatter(models, pts) {
    const svg = $("mr-scatter");
    svg.innerHTML = "";
    const W = 980, H = 410;
    const pad = { l: 58, r: 28, t: 20, b: 48 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    const xKey = state.xMetric;
    const yKey = state.yMetric;
    const isLogX = xKey !== "latencySec";

    const rawXs = pts.map((p) => p[xKey]);
    const rawYs = pts.map((p) => p[yKey]);
    const xMin = isLogX ? Math.min(...rawXs) * 0.78 : 0;
    const xMax = isLogX ? Math.max(...rawXs) * 1.28 : Math.max(...rawXs) * 1.08;
    const yMin = Math.max(0, Math.floor((Math.min(...rawYs) - 5) / 5) * 5);
    const yMax = Math.min(100, Math.ceil((Math.max(...rawYs) + 4) / 5) * 5);

    const sx = (v) => {
      if (isLogX) {
        const t = (Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin) || 1);
        return pad.l + t * pw;
      }
      return pad.l + ((v - xMin) / (xMax - xMin || 1)) * pw;
    };
    const sy = (v) => pad.t + ph - ((v - yMin) / (yMax - yMin || 1)) * ph;

    // Gridlines Y
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
      const val = yMin + ((yMax - yMin) * i) / ySteps;
      const y = sy(val);
      el("line", { x1: pad.l, x2: W - pad.r, y1: y, y2: y, class: "mr-grid-line" }, svg);
      const t = el("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", class: "mr-axis-tick" }, svg);
      t.textContent = Math.round(val);
    }

    // Gridlines X
    const xTicks = (xKey === "costPerTask" || xKey === "harnessCost")
      ? [0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 4, 8, 16, 32]
      : xKey === "blended"
      ? [1, 2, 4, 8, 16]
      : [0, 120, 240, 360, 480];

    xTicks.filter((v) => v >= xMin * 0.9 && v <= xMax * 1.05).forEach((val) => {
      const x = sx(val);
      if (x < pad.l || x > W - pad.r) return;
      el("line", { x1: x, x2: x, y1: pad.t, y2: H - pad.b, class: "mr-grid-line" }, svg);
      const t = el("text", { x, y: H - pad.b + 18, "text-anchor": "middle", class: "mr-axis-tick" }, svg);
      t.textContent = xKey === "latencySec" ? `${val}s` : `$${val < 1 ? val.toFixed(2) : val}`;
    });

    // Axes
    el("line", { x1: pad.l, x2: pad.l, y1: pad.t, y2: H - pad.b, class: "mr-axis-line" }, svg);
    el("line", { x1: pad.l, x2: W - pad.r, y1: H - pad.b, y2: H - pad.b, class: "mr-axis-line" }, svg);

    const xl = el("text", { x: pad.l + pw / 2, y: H - 10, "text-anchor": "middle", class: "mr-axis-label" }, svg);
    xl.textContent = X_LABELS[xKey];

    const yl = el("text", {
      x: 16, y: pad.t + ph / 2, "text-anchor": "middle", class: "mr-axis-label",
      transform: `rotate(-90 16 ${pad.t + ph / 2})`
    }, svg);
    yl.textContent = yKey === "videoVision" && state.task === "writing" ? "Writing Score" : Y_LABELS[yKey];

    // Better-corner subtle badge
    const goodHint = el("text", {
      x: pad.l + 8, y: pad.t + 14, class: "mr-axis-tick", fill: "#38bdf8", opacity: "0.7"
    }, svg);
    goodHint.textContent = "↖ Better (higher score, lower cost)";

    const hasFocus = state.pinned.size > 0 || state.hoveredModel !== null;
    const isHighlighted = (mId) =>
      (state.hoveredModel && state.hoveredModel === mId) || state.pinned.has(mId);

    // Pareto frontier
    const frontier = computePareto(pts, xKey, yKey);
    if (frontier.length > 1) {
      const d = frontier.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p[xKey]).toFixed(1)},${sy(p[yKey]).toFixed(1)}`).join(" ");
      el("path", { d, class: "mr-frontier-line" }, svg);
    }

    // Thinking curves per model
    models.forEach((model) => {
      const mPts = pts
        .filter((p) => p.model.id === model.id)
        .sort((a, b) => a[xKey] - b[xKey]);
      if (mPts.length < 2) return;
      const d = mPts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p[xKey]).toFixed(1)},${sy(p[yKey]).toFixed(1)}`).join(" ");
      const cls = ["mr-model-curve"];
      if (hasFocus) cls.push(isHighlighted(model.id) ? "is-active" : "is-dim");
      el("path", { d, stroke: model.color, class: cls.join(" ") }, svg);
    });

    // Top pick halo
    const topPick = pts.slice().sort((a, b) => b.utility - a.utility)[0];

    // Points
    pts.forEach((p) => {
      const cx = sx(p[xKey]);
      const cy = sy(p[yKey]);
      const active = isHighlighted(p.model.id);
      const dimmed = hasFocus && !active;
      const isFrontier = frontier.includes(p);
      const isTop = p === topPick;

      if (isTop && !dimmed) {
        el("circle", {
          cx, cy, r: 12.5, fill: "none", stroke: "#38bdf8",
          "stroke-width": "1.6", "stroke-dasharray": "3 2", opacity: "0.9"
        }, svg);
      }

      const g = el("g", { class: dimmed ? "mr-pt is-dim" : "mr-pt" }, svg);
      el("circle", {
        cx, cy, r: isTop ? 7.2 : isFrontier ? 6.2 : 5.1,
        fill: p.effort.verified ? p.model.color : "#07080f",
        stroke: p.model.color,
        "stroke-width": p.effort.verified ? 1.5 : 2.3
      }, g);

      g.addEventListener("mouseenter", (e) => {
        state.hoveredModel = p.model.id;
        showTooltip(e, p);
        applyHoverClasses(p.model.id);
      });
      g.addEventListener("mousemove", moveTooltip);
      g.addEventListener("mouseleave", () => {
        state.hoveredModel = null;
        hideTooltip();
        renderScatter(models, pts);
      });
      g.addEventListener("click", () => togglePin(p.model.id));

      // Label only the top effort of each model (or all efforts when pinned/hovered)
      const isMaxEff = p.effort === p.model.efforts[p.model.efforts.length - 1];
      if (isMaxEff || active || isTop) {
        const lbl = el("text", {
          x: cx + (cx > W - 120 ? -9 : 9),
          y: cy + (active && !isMaxEff ? -7 : 3.5),
          "text-anchor": cx > W - 120 ? "end" : "start",
          class: dimmed ? "mr-pt-label is-dim" : "mr-pt-label"
        }, svg);
        lbl.textContent = active ? `${p.model.name} ${p.effort.label}` : p.model.name;
      }
    });

    // Legend
    const leg = $("mr-legend");
    leg.innerHTML = "";
    DATA.models.forEach((m) => {
      const inPlat = state.platform === "all" || m.platforms.includes(state.platform);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "mr-chip";
      chip.style.setProperty("--chip-color", m.color);
      if (state.pinned.has(m.id)) chip.classList.add("is-pinned");
      if (!inPlat) chip.classList.add("is-off");
      chip.innerHTML = `<span class="mr-chip-dot"></span>${m.name}`;
      chip.addEventListener("click", () => togglePin(m.id));
      chip.addEventListener("mouseenter", () => {
        if (!inPlat) return;
        state.hoveredModel = m.id;
        applyHoverClasses(m.id);
      });
      chip.addEventListener("mouseleave", () => {
        state.hoveredModel = null;
        renderScatter(models, pts);
      });
      leg.appendChild(chip);
    });
    const hint = document.createElement("span");
    hint.className = "mr-legend-hint";
    hint.textContent = "Hover dot for details";
    leg.appendChild(hint);

    const ySel = $("mr-y-metric");
    const xSel = $("mr-x-metric");
    if (ySel) ySel.title = BENCH_INFO[state.yMetric] || "";
    if (xSel) xSel.title = BENCH_INFO[state.xMetric] || "";
    if ($("mr-y-tip")) $("mr-y-tip").title = BENCH_INFO[state.yMetric] || "";
    if ($("mr-x-tip")) $("mr-x-tip").title = BENCH_INFO[state.xMetric] || "";
    $("mr-reset-pins").hidden = state.pinned.size === 0;
  }

  function applyHoverClasses(modelId) {
    // Lightweight visual emphasis without rebuilding mid-mousemove tooltip
    const svg = $("mr-scatter");
    svg.querySelectorAll(".mr-model-curve").forEach((c) => {
      const m = DATA.models.find((x) => x.color === c.getAttribute("stroke"));
      const on = (m && m.id === modelId) || (m && state.pinned.has(m.id));
      c.classList.toggle("is-active", on);
      c.classList.toggle("is-dim", !on);
    });
  }

  function showTooltip(e, p) {
    const [pIn, pOut] = getInOutPrice(p.model, p.effort);
    const estMark = p.effort.verified ? "" : "~";
    tooltip.innerHTML = `
      <div class="mr-tt-head">
        <span class="mr-tt-name" style="color:${p.model.color}">${p.model.fullName}</span>
        <span class="mr-tt-tag">${p.effort.label}${p.effort.verified ? " · pub" : " · est"}</span>
      </div>
      <div class="mr-tt-grid">
        <span class="mr-tt-k">Task Fit</span><span class="mr-tt-v">${p.fit.toFixed(1)}</span>
        <span class="mr-tt-k">AA Intel</span><span class="mr-tt-v">${estMark}${p.intelligence}</span>
        <span class="mr-tt-k">Terminal-Bench 4.1</span><span class="mr-tt-v">${estMark}${p.terminalBench}%</span>
        <span class="mr-tt-k">FrontierCode 2.0</span><span class="mr-tt-v">${estMark}${p.frontierCode}%</span>
        <span class="mr-tt-k">${state.task === "writing" ? "Writing" : "Video / Vision"}</span><span class="mr-tt-v">${estMark}${p.videoVision}</span>
        <span class="mr-tt-k">Reliability</span><span class="mr-tt-v">${estMark}${p.reliability}</span>
        <div class="mr-tt-sep"></div>
        <span class="mr-tt-k">API In / Out</span><span class="mr-tt-v">$${pIn.toFixed(2)} / $${pOut.toFixed(2)}</span>
        <span class="mr-tt-k">API $/Task</span><span class="mr-tt-v">${fmtMoney(p.costPerTask)}</span>
        <span class="mr-tt-k">Harness (${p.harnessLabel})</span><span class="mr-tt-v">${fmtMoney(p.harnessCost)} (${p.harnessMult}x)</span>
        <span class="mr-tt-k">Speed · Time</span><span class="mr-tt-v">${p.model.speedTps} t/s · ${fmtTime(p.latencySec)}</span>
        <span class="mr-tt-k">Context</span><span class="mr-tt-v">${p.model.contextK >= 1000 ? (p.model.contextK / 1000).toFixed(1) + "M" : p.model.contextK + "K"}</span>
        <span class="mr-tt-k">Video</span><span class="mr-tt-v">${p.model.videoLabel}</span>
      </div>
      ${p.effort.note ? `<div class="mr-tt-note">${p.effort.note}</div>` : ""}
    `;
    tooltip.classList.add("is-visible");
    moveTooltip(e);
  }

  function moveTooltip(e) {
    const pad = 14;
    const tw = tooltip.offsetWidth || 268;
    const th = tooltip.offsetHeight || 240;
    let x = e.clientX + 16;
    let y = e.clientY - 12;
    if (x + tw + pad > window.innerWidth) x = e.clientX - tw - 16;
    if (y + th + pad > window.innerHeight) y = window.innerHeight - th - pad;
    if (y < pad) y = pad;
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function hideTooltip() {
    tooltip.classList.remove("is-visible");
  }

  // ---------- Render Benchmark Bars ----------
  function renderBenchBars(models, pts) {
    const readoutMap = {
      auto: "Auto best per model",
      low: "Low effort (closest)",
      medium: "Medium effort (closest)",
      high: "High effort (closest)",
      xhigh: "Extra effort (closest)",
      max: "Max effort (closest)"
    };
    $("mr-effort-readout").textContent = readoutMap[state.effort] || state.effort;

    const picks = models.map((m) => pickEffortForModel(m, pts)).filter(Boolean);
    picks.sort((a, b) => b.fit - a.fit);

    const list = $("mr-bench-list");
    list.innerHTML = "";
    picks.forEach((p) => {
      const row = document.createElement("div");
      row.className = "mr-bench-row" + (state.pinned.has(p.model.id) ? " is-pinned" : "");
      const bars = [
        { k: "IQ", v: Math.min(100, (p.intelligence / 70) * 100), raw: p.intelligence, c: "#38bdf8" },
        { k: "TB", v: Math.min(100, (p.terminalBench / 75) * 100), raw: Math.round(p.terminalBench), c: "#a78bfa" },
        { k: "FC", v: Math.min(100, (p.frontierCode / 60) * 100), raw: Math.round(p.frontierCode), c: "#34d399" },
        { k: state.task === "writing" ? "WR" : "VS", v: p.videoVision, raw: Math.round(p.videoVision), c: "#f472b6" },
        { k: "RL", v: p.reliability, raw: p.reliability, c: "#f59e0b" }
      ];
      row.innerHTML = `
        <div class="mr-bench-label">
          <span class="mr-bench-name"><span class="mr-chip-dot" style="background:${p.model.color}"></span>${p.model.name}</span>
          <span class="mr-bench-eff">${p.effort.label} · ${fmtMoney(p.costPerTask)}</span>
        </div>
        <div class="mr-bar-multi">
          ${bars.map((b) => `
            <div class="mr-mini-bar">
              <span>${b.k}<b>${b.raw}</b></span>
              <div class="mr-bar-track"><div class="mr-bar-fill" style="width:${b.v.toFixed(0)}%;background:${b.c}"></div></div>
            </div>
          `).join("")}
        </div>
        <div class="mr-bench-score" style="color:${p.model.color}">${p.fit.toFixed(1)}</div>
      `;
      row.addEventListener("click", () => togglePin(p.model.id));
      list.appendChild(row);
    });
  }

  // ---------- Render Quota / API Burn ----------
  function renderQuota(models, pts) {
    const platIds = state.platform === "all" ? ["antigravity", "cursor", "codex"] : [state.platform];
    const sumWrap = $("mr-quota-summary");
    sumWrap.innerHTML = "";
    sumWrap.style.gridTemplateColumns = `repeat(${platIds.length}, minmax(0, 1fr))`;

    platIds.forEach((pid) => {
      const p = DATA.platforms[pid];
      const tier = p.tiers[state.tier];
      const card = document.createElement("div");
      card.className = "mr-quota-card";
      card.innerHTML = `
        <div class="mr-quota-head" style="color:${p.color}">
          <span>${p.label}</span>
          <span>~$${tier.weeklyBudgetUsd}/wk</span>
        </div>
        <div class="mr-quota-sub">${tier.label} · ${tier.note}</div>
      `;
      sumWrap.appendChild(card);
    });

    // Estimate weekly tasks for each visible model on its primary visible platform
    const rows = [];
    models.forEach((m) => {
      const pick = pickEffortForModel(m, pts);
      if (!pick) return;
      const targetPid = state.platform !== "all" && m.platforms.includes(state.platform)
        ? state.platform
        : m.platforms[0];
      const pMeta = DATA.platforms[targetPid];
      const tier = pMeta.tiers[state.tier];
      const bill = m.platformBilling[targetPid] || { poolMultiplier: 1, mode: "API" };
      const estTasks = Math.max(1, Math.round(tier.weeklyBudgetUsd / (pick.costPerTask * bill.poolMultiplier)));
      rows.push({ model: m, pick, pMeta, bill, estTasks });
    });

    rows.sort((a, b) => b.estTasks - a.estTasks);
    const maxTasks = Math.max(10, ...rows.map((r) => r.estTasks));

    const list = $("mr-quota-list");
    list.innerHTML = "";
    rows.forEach((r) => {
      const pct = Math.min(100, (Math.log10(r.estTasks + 1) / Math.log10(maxTasks + 1)) * 100);
      const row = document.createElement("div");
      row.className = "mr-quota-row";
      row.innerHTML = `
        <div class="mr-quota-model" title="${r.pMeta.label} (${r.bill.mode})">
          <span class="mr-chip-dot" style="background:${r.model.color}"></span>
          <span>${r.model.name}</span>
        </div>
        <div class="mr-quota-bar">
          <div class="mr-quota-fill" style="width:${pct.toFixed(1)}%;background:${r.pMeta.color}"></div>
          <span class="mr-quota-mode">${r.pMeta.label} · ${r.pick.effort.label}</span>
        </div>
        <div class="mr-quota-num">${r.estTasks >= 999 ? "999+" : r.estTasks} <span style="color:#64748b;font-size:0.65rem">/wk</span></div>
      `;
      list.appendChild(row);
    });
  }

  // ---------- Render Matrix Table ----------
  function renderTable(models, pts) {
    const rows = models.map((m) => pickEffortForModel(m, pts)).filter(Boolean);
    const getVal = (p, k) => {
      if (k === "name") return p.model.name;
      if (k === "effort") return EFFORT_ORDER[p.effort.level] || 0;
      if (k === "priceIn") return getInOutPrice(p.model, p.effort)[0];
      if (k === "speedTps") return p.model.speedTps;
      return p[k];
    };
    rows.sort((a, b) => {
      const av = getVal(a, state.sortKey);
      const bv = getVal(b, state.sortKey);
      const cmp = typeof av === "string" ? av.localeCompare(bv) : av - bv;
      return state.sortDir === "asc" ? cmp : -cmp;
    });

    const tbody = $("mr-tbody");
    tbody.innerHTML = "";
    rows.forEach((p) => {
      const [pIn, pOut] = getInOutPrice(p.model, p.effort);
      const est = p.effort.verified ? "" : "~";
      const tr = document.createElement("tr");
      if (state.pinned.has(p.model.id)) tr.classList.add("is-pinned");
      tr.innerHTML = `
        <td><strong style="color:${p.model.color}">${p.model.name}</strong> <span style="color:#64748b;font-size:0.72rem">${p.model.fullName}</span></td>
        <td><span class="mr-pill">${p.effort.label}</span></td>
        <td class="is-num"><strong>${p.fit.toFixed(1)}</strong></td>
        <td class="is-num">${est}${p.intelligence}</td>
        <td class="is-num">${est}${p.terminalBench}%</td>
        <td class="is-num">${est}${p.frontierCode}%</td>
        <td class="is-num">${est}${Math.round(p.videoVision)}</td>
        <td class="is-num">${est}${p.reliability}</td>
        <td class="is-num">$${pIn.toFixed(2)} / $${pOut.toFixed(2)}</td>
        <td class="is-num">${fmtMoney(p.costPerTask)}</td>
        <td class="is-num" title="${p.harnessLabel} · ${p.harnessMode}"><strong>${fmtMoney(p.harnessCost)}</strong> <span style="color:#64748b;font-size:0.65rem">${p.harnessMult}x</span></td>
        <td class="is-num">${p.model.speedTps}</td>
        <td><span class="mr-pill ${p.model.videoMode === "native" ? "is-native" : ""}">${p.model.videoLabel}</span></td>
        <td>${p.model.platforms.map((id) => `<span class="mr-pill is-${id}">${DATA.platforms[id].label}</span>`).join("")}</td>
      `;
      tr.addEventListener("click", () => togglePin(p.model.id));
      tbody.appendChild(tr);
    });
  }

  function render() {
    const models = visibleModels();
    const pts = buildPoints(models);
    renderVerdicts(pts);
    renderScatter(models, pts);
    renderBenchBars(models, pts);
    renderQuota(models, pts);
    renderTable(models, pts);
  }

  initStaticControls();
  render();
})();
