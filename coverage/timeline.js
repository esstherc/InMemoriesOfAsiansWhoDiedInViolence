window.CoverageTimeline = (function () {
  "use strict";
  function build(ctx) {
    const { groups, cutoff, dayNum, dated, tr, reports, date, esc, label, names, button, subset, note } = ctx;
    const rows = groups.map(g => {
      const start = dayNum(g.incident);
      const points = g.stories.filter(dated).map(m => ({ m, day: dayNum(m.date) - start }))
        .sort((a, b) => a.day - b.day);
      const unknown = g.stories.filter(m => !dated(m));
      const end = Math.max(0, cutoff - start);
      const all = button(reports(g.stories.length), label(g), [g]);
      const missing = unknown.length ? ' · ' + button(tr(unknown.length + ' 条日期不详', unknown.length + ' undated'),
        label(g) + ' · ' + tr("日期不详", "Undated"), [subset(g, unknown)]) : '';
      const html = '<li class="tl-row"><div class="tl-label"><span class="tl-names">' + names(g) +
        '</span><span class="meta">' + esc(g.place + ' · ' + date(g.incident)) + '</span><span class="meta">' +
        all + missing + '</span><span class="tl-visible meta"></span></div><div class="tl-track"></div></li>';
      return { g, points, end, html };
    });
    const max = Math.max(1, ...rows.map(r => r.end));
    const presets = [[0, tr("全部", "All time")], [7, tr("前 7 天", "First 7 days")],
      [30, tr("前 30 天", "First 30 days")], [365, tr("第一年", "First year")]];
    const control = (op, text, title) => '<button type="button" data-op="' + op + '" aria-label="' + title + '">' + text + '</button>';
    const html = note(tr("每行代表一起事件，圆点表示报道发表的时间。相近的报道会合并显示，点内数字表示报道数量。点击圆点查看相关报道，或点击左侧的报道总数查看全部。时间轴截至本站资料更新日期。", "Each row represents one incident. Dots show when reports were published. Reports published close together are grouped into a single dot, with the number inside showing how many. Select a dot to see those reports or the total on the left to see all reports for that incident. The timeline ends on the date of our latest update.")) +
      '<div class="cov-key"><span><i class="mark general"></i>' + tr("大众媒体", "General-audience outlets") +
      '</span><span><i class="mark community"></i>' + tr("亚裔社群媒体", "Asian community media") +
      '</span><span><i class="mark mixed"></i>' + tr("两类都有", "Both") + '</span></div>' +
      '<div class="tl-wrap"><div class="tl-tools"><div class="tl-controls cov-chips">' +
      presets.map(([d, text]) => control(d, text, text)).join("") +
      control("out", "−", tr("缩小", "Zoom out")) + control("in", "+", tr("放大", "Zoom in")) +
      '<input type="range" min="0" step="1" value="0" aria-label="' + tr("移动时间范围", "Move time window") +
      '"></div><output></output><div class="tl-axis"><div class="tl-axis-pad">' + tr("距事发时间", "Time since incident") +
      '</div><div class="tl-axis-track"></div></div></div><ol class="tl">' + rows.map(r => r.html).join("") + '</ol></div>';
    return { html, rows, max, ctx };
  }

  function mount(root, timeline, open) {
    const { rows, max, ctx } = timeline;
    const { tr, reports, date, label, community, subset } = ctx;
    const wrap = root.querySelector(".tl-wrap");
    const axis = wrap.querySelector(".tl-axis-track");
    const slider = wrap.querySelector("input");
    const controls = wrap.querySelector(".tl-controls");
    const tracks = wrap.querySelectorAll(".tl-track");
    const counts = wrap.querySelectorAll(".tl-visible");
    const tip = document.createElement("div");
    tip.className = "tl-hover";
    tip.setAttribute("aria-hidden", "true");
    wrap.appendChild(tip);
    const hide = () => { tip.hidden = true; };
    function show(btn, text) {
      const box = btn.getBoundingClientRect();
      tip.textContent = text;
      tip.hidden = false;
      tip.style.left = Math.max(6, Math.min(box.left + box.width / 2 - tip.offsetWidth / 2, document.documentElement.clientWidth - tip.offsetWidth - 6)) + "px";
      tip.style.top = (box.top > tip.offsetHeight + 8 ? box.top - tip.offsetHeight - 6 : box.bottom + 6) + "px";
    }
    let start = 0, span = max, full = true;
    const end = () => start + span;
    const pos = d => full ? Math.log1p(d) / Math.log1p(max) : (d - start) / span;
    const dayLabel = d => d === 0 ? tr("当天", "Day 0") : tr(d + " 天", d + (d === 1 ? " day" : " days"));
    const milestones = new Map([
      [0, dayLabel(0)], [1, dayLabel(1)], [7, tr("1 周", "1 week")],
      [30, tr("1 个月", "1 month")], [182, tr("6 个月", "6 months")],
      [365, tr("1 年", "1 year")], [730, tr("2 年", "2 years")], [1825, tr("5 年", "5 years")]
    ]);
    function draw() {
      hide();
      wrap.classList.toggle("zoomed", span < max);
      const width = axis.clientWidth || 300;
      slider.max = max - span;
      slider.value = start;
      slider.hidden = full || span === max;
      slider.setAttribute("aria-valuetext", dayLabel(start));
      controls.querySelectorAll("button").forEach(btn => {
        const key = btn.dataset.op;
        if (key === "in") btn.disabled = span <= 1;
        else if (key === "out") btn.disabled = full;
        else btn.setAttribute("aria-pressed", String(+key === 0 ? full : !full && !start && span === +key - 1));
      });
      const capacity = Math.max(1, Math.floor(width / 88));
      const candidates = full ? [...milestones.keys()].filter(d => d <= max) :
        Array.from({length: capacity + 1}, (_, i) => start + Math.round(span * i / capacity));
      const lastTick = candidates[candidates.length - 1];
      const ticks = [start];
      for (const d of candidates) {
        if (d > start && d < lastTick && (pos(d) - pos(ticks[ticks.length - 1])) * width >= (full ? 58 : 72) &&
            (pos(lastTick) - pos(d)) * width >= (full ? 76 : 85)) ticks.push(d);
      }
      ticks.push(lastTick);
      axis.innerHTML = ticks.map(d => '<span class="' + (d === start ? "is-first" : d === lastTick ? "is-last" : "") +
        '" style="left:' + pos(d)*100 + '%">' + (full ? milestones.get(d) : dayLabel(d)) + '</span>').join("");
      const lines = ticks.map(d => '<b class="tl-tick" style="left:' + pos(d)*100 + '%"></b>').join("");
      let total = 0;
      rows.forEach(({ g, points, end: last }, i) => {
        const track = tracks[i];
        track.innerHTML = lines + (last < start ? "" : '<i class="tl-line" style="width:' + pos(Math.min(last, end()))*100 + '%"></i>');
        const visible = points.filter(p => p.day >= start && p.day <= end());
        total += visible.length;
        counts[i].textContent = !full ? tr("当前范围 " + visible.length + " 条", reports(visible.length) + " in view") : "";
        const clusters = [];
        for (const p of visible) {
          const x = pos(p.day);
          const prev = clusters[clusters.length - 1];
          if (prev && (x - prev.x) * width < 40) prev.items.push(p.m);
          else clusters.push({ x, items: [p.m] });
        }
        clusters.forEach(({x, items}) => {
          const btn = document.createElement("button");
          const type = items.every(community) ? "community" : items.some(community) ? "mixed" : "general";
          const a = items[0], b = items[items.length - 1];
          const range = date(a.date) + (a.date === b.date ? "" : " – " + date(b.date));
          const title = label(g) + " · " + range;
          btn.type = "button";
          btn.className = "tl-cluster " + type;
          btn.style.left = x * 100 + "%";
          const group = type === "mixed" ? tr("两类媒体", "Both outlet types") : type === "community" ? tr("社群媒体", "Community media") : tr("大众媒体", "General-audience outlets");
          const text = range + " · " + reports(items.length) + " · " + (items.length === 1 ? a.outlet : group);
          btn.setAttribute("aria-label", label(g) + " · " + text);
          btn.onmouseenter = btn.onfocus = () => show(btn, text);
          btn.onmouseleave = btn.onblur = hide;
          btn.setAttribute("aria-haspopup", "dialog");
          btn.innerHTML = '<span class="mark ' + type + '">' + (items.length > 1 ? items.length : "") + '</span>';
          btn.onclick = () => { hide(); open(title, [subset(g, items)]); };
          track.appendChild(btn);
        });
      });
      wrap.querySelector("output").textContent = (full ? tr("全部时间 · 初期刻度放大", "All time · early days expanded") :
        tr("事发后第 " + start + "–" + end() + " 天", "Days " + start + "–" + end())) + " · " + reports(total);
    }
    controls.onclick = e => {
      const btn = e.target.closest("[data-op]");
      if (!btn) return;
      const key = full && btn.dataset.op === "in" ? "30" : btn.dataset.op;
      if (key === "in" || key === "out") {
        const size = key === "in" ? Math.max(1, Math.floor(span / 2)) : span * 2;
        full = size >= max;
        if (start) start = Math.max(0, Math.min(max - size, start + Math.floor((span - size) / 2)));
        span = Math.min(max, size);
      } else {
        full = +key === 0;
        start = 0;
        span = full ? max : Math.min(max, +key - 1);
      }
      draw();
    };
    slider.oninput = () => { start = Number(slider.value); draw(); };
    tracks.forEach(track => {
      track.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0 || span >= max || e.target.closest("button")) return;
        const origin = start, x = e.clientX;
        track.setPointerCapture(e.pointerId);
        track.onpointermove = move => {
          if (move.pointerId !== e.pointerId) return;
          const next = Math.min(max - span, Math.max(0, origin + Math.round((x - move.clientX) * span / track.clientWidth)));
          if (next !== start) { start = next; draw(); }
        };
        track.onlostpointercapture = () => { track.onpointermove = null; };
      };
    });
    draw();
    let width = axis.clientWidth;
    function resize() {
      if (axis.clientWidth === width) return;
      width = axis.clientWidth;
      draw();
    }
    window.addEventListener("resize", resize);
    const dismiss = e => { if (e.key === "Escape") hide(); };
    window.addEventListener("scroll", hide);
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("keydown", dismiss);
    };
  }
  return { build, mount };
})();
