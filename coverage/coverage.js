"use strict";
window.Coverage = function ({ D, lang, view, esc, fmtDate, ext, outletName, outletLoc, outletLabel, neutral }) {
  const zh = lang === "zh";
  const tr = (cn, en) => zh ? cn : en;
  const reports = n => zh ? n + " 条报道" : n + (n === 1 ? " report" : " reports");
  const date = s => fmtDate(s, lang, "short");
  const t = {
    v_label: tr("浏览报道", "Explore coverage"),
    v_table: tr("按人物", "By person"), v_timeline: tr("报道时间线", "Timeline"),
    v_matrix: tr("按媒体类型", "By outlet type"), v_media: tr("按媒体机构", "News outlets"),
    national: tr("全国性媒体", "National"), local_tv: tr("地方电视台", "Local TV"),
    local_news: tr("其他地方媒体", "Other local news"), k_comm: tr("亚裔社群媒体", "Asian community media"),
    o_outlet: tr("媒体名称", "News outlet"), o_type: tr("类型", "Type"), o_loc: tr("媒体所在地", "Location"),
    md_all: tr("全部", "All"), md_search: tr("搜索媒体名称", "Search by outlet name"),
    md_loc_all: tr("全部地区", "All locations"), md_loc_none: tr("所在地不详", "Location unknown"),
    md_more: tr("显示全部媒体", "Show all outlets"), md_less: tr("只看报道过至少两起事件的媒体", "Show only outlets covering 2+ incidents"),
    md_count: (n, total) => tr("共 " + total + " 家媒体，当前显示 " + n + " 家", "Showing " + n + " of " + total + " outlets"),
    md_inc: tr("涉及事件数", "Incidents covered"), md_fol: tr("持续追踪", "Followed"),
    c_stories: tr("报道数", "Reports"),
    md_note: () => tr("默认显示报道过至少两起事件的媒体。点击媒体名称或数字，可以查看相关报道。横条表示这家媒体报道过的事件数量，亮色部分表示其中有多少起得到持续追踪。", "By default, we show outlets that covered at least two incidents. Select an outlet name or a number to see the reports. Each bar shows how many incidents the outlet covered. The highlighted portion shows how many it covered at least twice.")
  };
  const kindLabel = k => k === "community" ? t.k_comm : t[k];
  const follow = tr("同一家媒体对同一事件有至少两条报道，就计为持续追踪。两条报道可能在同一天发表。", "We count an outlet as having followed an incident if we found at least two reports from it, even on the same day.");
  const label = g => g.people.map(p => p.name).join(", ");
  const local = m => m.kind === "local_tv" || m.kind === "local_news";
  const community = m => m.kind === "community";
  const national = m => m.kind === "national";
  const dated = m => /^\d{4}-\d{2}-\d{2}$/.test(m.date);
  const panes = [];
  function button(text, title, groups, hint = title) {
    const items = groups.filter(g => g.stories.length);
    if (!items.length) return esc(text);
    const id = panes.push({ title, items }) - 1;
    return '<button type="button" class="cov-open" data-pane="' + id + '" aria-haspopup="dialog" aria-label="' +
      esc(hint + " · " + text) + '">' + esc(text) + '</button>';
  }
  const subset = (g, stories) => ({ ...g, stories });
  const matching = (gs, filter) => gs.map(g => subset(g, g.stories.filter(filter))).filter(g => g.stories.length);

  var COV_KINDS = ["national", "local_tv", "local_news", "community"];
  function dayNum(s) { var p = s.split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  // One group per incident; people killed in the same incident share their stories, counted once by link.
  function covGroups() {
    var map = {}, order = [];
    D.people.forEach(function (p) {
      var k = p.incident + "|" + p.place, g = map[k];
      if (!g) { g = map[k] = { incident: p.incident, place: p.place, people: [], seen: {}, stories: [] }; order.push(g); }
      g.people.push({ id: p.id, name: p.name });
      (p.media || []).forEach(function (m) {
        if (COV_KINDS.indexOf(m.kind) < 0 || g.seen[m.url]) return;
        g.seen[m.url] = 1; g.stories.push(m);
      });
    });
    return order;
  }
  function covNames(lang, g) {
    return g.people.map(function (p) { return '<a href="#/' + lang + '/p/' + p.id + '">' + esc(p.name) + '</a>'; }).join(", ");
  }
  function covTabs(lang, view) {
    var items = [["table", t.v_table, ""], ["timeline", t.v_timeline, "/timeline"], ["matrix", t.v_matrix, "/matrix"], ["media", t.v_media, "/media"]];
    return '<nav class="cov-views" aria-label="' + esc(t.v_label) + '">' + items.map(function (i) {
      return '<a href="#/' + lang + '/coverage' + i[2] + '"' + (i[0] === view ? ' aria-current="page"' : "") + ">" + esc(i[1]) + "</a>";
    }).join("") + "</nav>";
  }

  const groups = covGroups();
  const cutoff = dayNum(D.generated);
  const note = text => '<p class="cov-note">' + esc(text) + '</p>';
  function overview() {
    const n = groups.length;
    const locals = matching(groups, local);
    const communities = matching(groups, community);
    const nationals = matching(groups, national);
    const total = groups.reduce((sum, g) => sum + g.stories.length, 0);
    const localCount = locals.reduce((sum, g) => sum + g.stories.length, 0);
    const missing = groups.filter(g => !g.stories.some(national));
    const overlap = matching(missing, community);
    const eligible = groups.filter(g => cutoff - dayNum(g.incident) >= 365);
    const later = eligible.map(g => subset(g, g.stories.filter(m =>
      dated(m) && dayNum(m.date) <= cutoff && dayNum(m.date) - dayNum(g.incident) >= 365
    ))).filter(g => g.stories.length);
    const metric = (text, items) => '<div>' + button(items.length + " / " + n, text, items) + '<span>' + esc(text) + '</span></div>';
    const pct = total ? (100 * localCount / total).toFixed(1) + "%" : "";
    const localLinks = button(localCount, tr("地方媒体报道", "Local coverage"), locals);
    const allLinks = button(total, tr("全部事件的报道", "Coverage of all incidents"), groups);
    const other = button(overlap.length, tr("未找到全国性媒体报道的事件 · 社群媒体报道", "Community coverage where we found no national reports"), overlap);
    let html = '<header class="cov-intro"><h1>' + tr("谁在报道他们？", "Who told their stories?") + '</h1>' +
      note(tr("截至 " + date(D.generated) + "，我们记录了 " + n + " 起事件中 " + D.people.length + " 位逝者的故事。点击数字，查看各类媒体报道了哪些事件。", "As of " + date(D.generated) + ", we’ve documented " + D.people.length + " lives lost in " + n + " incidents. Select a figure to see which incidents each group of outlets covered.")) +
      '<div class="cov-metrics">' + metric(tr("地方媒体", "Local outlets"), locals) + metric(t.k_comm, communities) + metric(tr("全国性媒体", "National outlets"), nationals) + '</div>';
    if (total) html += '<p>' + tr(
      '按事件统计，我们找到的 ' + allLinks + ' 条报道中，有 ' + localLinks + ' 条来自地方电视台和其他地方媒体，占 ' + pct + '。',
      'Local TV stations and other local outlets accounted for ' + localLinks + ' of the ' + allLinks + ' reports we found across these incidents (' + pct + ').') + '</p>';
    if (missing.length) html += '<p>' + tr(
      '有 ' + missing.length + ' 起事件，我们没有找到全国性媒体的报道，但亚裔社群媒体报道了其中 ' + other + ' 起。',
      'We found no national coverage for ' + missing.length + (missing.length === 1 ? ' incident.' : ' incidents.') + ' Asian community outlets covered ' + other + ' of them.') + '</p>';
    if (eligible.length) {
      const count = button(later.length, tr("事发至少一年后的报道", "Reports a year or more later"), later);
      html += '<p>' + tr('在事发已满一年的 ' + eligible.length + ' 起事件中，有 ' + count + ' 起在事发一年后仍能找到相关报道。',
        'For ' + count + ' of the ' + eligible.length + (eligible.length === 1 ? ' incident' : ' incidents') + ' that took place at least a year ago, we found reports published a year or more later.') + '</p>';
    }
    return html + '<details class="cov-method"><summary>' + tr("这些数字怎么算？", "How we count coverage") + '</summary>' +
      note(tr("这些数字来自本站收录的报道。同一起事件可能有多家媒体报道，即使有多位逝者，我们也只算一起。按人物查看时，列出的是每个人页面上的所有链接。", "These figures reflect the reports we’ve collected. We count each incident once, even when several people died. More than one type of outlet may have covered it. The person view includes all links on each profile.")) + '</details></header>';
  }

  function covTables() {
    const headers = zh ? ["姓名", "收录链接", "大众媒体家数", "持续追踪的媒体"] :
      ["Name", "Links", "General-audience outlets", "Outlets that followed the case"];
    const rows = D.people.map(p => {
      const g = { people: [p], incident: p.incident, place: p.place, stories: p.media };
      const mainstream = p.media.filter(m => p.tally.mainstream_outlets.includes(m.outlet));
      const tracked = p.tally.tracked.map(o => button(outletLabel(o), p.name + " · " + outletLabel(o),
        [subset(g, p.media.filter(m => m.outlet === o))])).join(zh ? "、" : ", ");
      return '<tr><th scope="row">' + covNames(lang, g) + '</th><td class="num">' +
        button(p.tally.total, p.name, [g]) + '</td><td class="num">' +
        button(p.tally.mainstream, p.name + " · " + headers[2], [subset(g, mainstream)]) +
        '</td><td>' + (tracked || tr("暂未找到", "None found")) + '</td></tr>';
    });
    return note(tr("点击姓名阅读生平，点击数字或媒体名称查看相关链接。大众媒体包括全国性媒体、地方电视台和其他地方媒体。", "Select a name to read a profile, or a number or outlet to see the sources. General-audience outlets include national and local media.") + " " + follow) +
      '<div class="table-wrap"><table class="cov-people"><thead><tr>' +
      headers.map((s, i) => '<th scope="col" class="' + (i === 1 || i === 2 ? 'num' : '') + '">' + s + '</th>').join("") +
      '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
  }

  function covMatrix() {
    const rows = groups.map(g => {
      const cells = COV_KINDS.map(k => {
        const items = g.stories.filter(m => m.kind === k);
        const n = items.length;
        const repeat = new Set(items.map(m => outletName(m.outlet))).size < n;
        const title = label(g) + " · " + kindLabel(k);
        const count = n ? button(n, title, [subset(g, items)]) : '<span aria-hidden="true">—</span><span class="sr">0</span>';
        const dot = repeat ? '<span class="mx-f" aria-hidden="true"> ●</span><span class="sr">' + t.md_fol + '</span>' : '';
        return '<td class="mx m' + (!n ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3) + '">' + count + dot + '</td>';
      });
      return '<tr><th scope="row">' + covNames(lang, g) + '<span class="meta">' + esc(g.place + " · " + date(g.incident)) +
        '</span></th>' + cells.join("") + '</tr>';
    });
    return note(tr("每行代表一起事件。数字表示各类媒体发表的报道数量。● 表示其中至少有一家媒体持续追踪了这起事件。", "Each row represents one incident. The numbers show how many reports each type of outlet published. A ● means at least one outlet in that category followed the incident.") + " " + follow) +
      '<div class="table-wrap"><table class="mx-table"><thead><tr><th scope="col">' + tr("事件", "Incident") + '</th>' +
      COV_KINDS.map(k => '<th scope="col" class="mx">' + kindLabel(k) + '</th>').join("") +
      '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
  }

  function covMedia(lang) {
    var gs = groups, by = {}, list = [];
    gs.forEach(function (g) {
      var inc = {};
      g.stories.forEach(function (m) {
        var k = outletName(m.outlet), o = by[k];
        if (!o) { o = by[k] = { name: k, loc: "", kinds: {}, inc: 0, fol: 0, stories: 0 }; list.push(o); }
        if (!o.loc) o.loc = outletLoc(m.outlet);
        o.kinds[m.kind] = (o.kinds[m.kind] || 0) + 1; o.stories++; inc[k] = (inc[k] || 0) + 1;
      });
      Object.keys(inc).forEach(function (k) { by[k].inc++; if (inc[k] >= 2) by[k].fol++; });
    });
    var states = {};
    list.forEach(function (o) {
      var n = 0; Object.keys(o.kinds).forEach(function (k) { if (o.kinds[k] > n) { n = o.kinds[k]; o.kind = k; } });
      o.st = o.loc ? o.loc.split(", ").pop() : ""; if (o.st) states[o.st] = (states[o.st] || 0) + 1;
    });
    list.sort(function (a, b) { return b.inc - a.inc || b.fol - a.fol || b.stories - a.stories || (a.name < b.name ? -1 : 1); });
    var N = gs.length;
    var chips = '<button type="button" data-k="all" aria-pressed="true">' + esc(t.md_all) + "</button>" + COV_KINDS.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="false">' + esc(t[k === "community" ? "k_comm" : k]) + "</button>"; }).join("");
    var opts = '<option value="">' + esc(t.md_loc_all) + "</option>" + Object.keys(states).sort().map(function (s) { return '<option value="' + s + '">' + esc(s) + " (" + states[s] + ")</option>"; }).join("") + '<option value="-">' + esc(t.md_loc_none) + "</option>";
    function th(key, label, cls, sort) { return '<th scope="col"' + (cls ? ' class="' + cls + '"' : "") + ' data-key="' + key + '"' + (sort ? ' aria-sort="descending"' : "") + '><button type="button" class="th-sort">' + esc(label) + '<span class="th-ind" aria-hidden="true">' + (sort ? "▼" : "") + "</span></button></th>"; }
    var rows = list.map(function (o) {
      const items = matching(gs, m => outletName(m.outlet) === o.name);
      const followed = items.filter(g => g.stories.length >= 2);
      const open = value => button(value, o.name, items);
      var type = o.kind === "community" ? t.k_comm : t[o.kind];
      return '<tr data-n="' + esc(o.name.toLowerCase()) + '" data-kind="' + o.kind + '" data-st="' + esc(o.st) + '" data-loc="' + esc(o.loc) + '" data-type="' + esc(type) + '" data-inc="' + o.inc + '" data-fol="' + o.fol + '" data-stories="' + o.stories + '"><td>' + open(o.name) + "</td><td>" + esc(type) + "</td><td>" + esc(o.loc || "—") + '</td><td class="md-bar"><span class="bar" aria-hidden="true"><i style="width:' + (o.inc / N * 100).toFixed(1) + '%"></i><i class="f" style="width:' + (o.fol / N * 100).toFixed(1) + '%"></i></span><span class="md-n">' + open(o.inc) + '</span></td><td class="num">' + button(o.fol, o.name + " · " + t.md_fol, followed) + '</td><td class="num">' + open(o.stories) + "</td></tr>";
    }).join("");
    return '<p class="cov-note">' + esc(t.md_note(N) + " " + follow) + '</p><div class="md-ctl"><div class="cov-chips" role="group" aria-label="' + esc(t.o_type) + '">' + chips + "</div>" +
      '<div class="md-fields"><label><span class="sr">' + esc(t.md_search) + '</span><input type="search" class="md-q" placeholder="' + esc(t.md_search) + '" autocomplete="off"></label><label><span class="sr">' + esc(t.o_loc) + '</span><select class="md-loc">' + opts + "</select></label></div>" +
      '<p class="md-line"><span class="md-count" aria-live="polite"></span><button type="button" class="md-more"></button></p></div>' +
      '<div class="table-wrap"><table class="md-table"><caption class="sr">' + esc(t.v_media) + "</caption><thead><tr>" + th("n", t.o_outlet) + th("type", t.o_type) + th("loc", t.o_loc) + th("inc", t.md_inc, "", true) + th("fol", t.md_fol, "num") + th("stories", t.c_stories, "num") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }
  function initMediaFilter(main) {
    var box = main.querySelector(".md-ctl"); if (!box) return;
    var tbody = main.querySelector(".md-table tbody"), rows = [].slice.call(tbody.children), ths = [].slice.call(main.querySelectorAll(".md-table th[data-key]"));
    var cnt = box.querySelector(".md-count"), more = box.querySelector(".md-more"), qi = box.querySelector(".md-q"), sel = box.querySelector(".md-loc");
    var kind = "all", all = false, skey = "inc", sdir = -1;
    var NUM = { inc: 1, fol: 1, stories: 1 };
    function cmp(a, b) {
      var r = 0;
      if (skey === "n") r = a.getAttribute("data-n").localeCompare(b.getAttribute("data-n"));
      else if (skey === "type") r = a.getAttribute("data-type").localeCompare(b.getAttribute("data-type"));
      else if (skey === "loc") { var x = a.getAttribute("data-loc"), y = b.getAttribute("data-loc"); if (!x || !y) return (x ? -1 : y ? 1 : 0); r = x.localeCompare(y); }
      else r = +a.getAttribute("data-" + skey) - +b.getAttribute("data-" + skey);
      if (r) return r * sdir;
      return (+b.getAttribute("data-inc") - +a.getAttribute("data-inc")) || (+b.getAttribute("data-fol") - +a.getAttribute("data-fol")) || (+b.getAttribute("data-stories") - +a.getAttribute("data-stories")) || a.getAttribute("data-n").localeCompare(b.getAttribute("data-n"));
    }
    function apply() {
      var q = qi.value.trim().toLowerCase(), st = sel.value, narrowed = !!(q || st), shown = 0;
      rows.forEach(function (r) {
        var s = r.getAttribute("data-st");
        var ok = (kind === "all" || r.getAttribute("data-kind") === kind) && (!q || r.getAttribute("data-n").indexOf(q) >= 0) && (!st || (st === "-" ? !s : s === st)) && (all || narrowed || +r.getAttribute("data-inc") >= 2);
        r.hidden = !ok; if (ok) shown++;
      });
      cnt.textContent = t.md_count(shown, rows.length); more.textContent = all ? t.md_less : t.md_more;
    }
    function sortRows() {
      rows.sort(cmp).forEach(function (r) { tbody.appendChild(r); });
      ths.forEach(function (h) {
        var on = h.getAttribute("data-key") === skey;
        if (on) h.setAttribute("aria-sort", sdir > 0 ? "ascending" : "descending"); else h.removeAttribute("aria-sort");
        h.querySelector(".th-ind").textContent = on ? (sdir > 0 ? "▲" : "▼") : "";
      });
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-k")) { kind = b.getAttribute("data-k"); [].forEach.call(box.querySelectorAll("[data-k]"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }
      else all = !all;
      apply();
    });
    qi.addEventListener("input", apply); sel.addEventListener("change", apply);
    main.querySelector(".md-table thead").addEventListener("click", function (e) {
      var h = e.target.closest && e.target.closest("th[data-key]"); if (!h) return;
      var k = h.getAttribute("data-key");
      if (k === skey) sdir = -sdir; else { skey = k; sdir = NUM[k] ? -1 : 1; }
      sortRows();
    });
    apply();
  }


  function reportGroup(g) {
    const links = g.stories.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")).map(m => {
      const safeURL = /^https?:\/\//i.test(m.url);
      const headline = safeURL ? window.ReadingChoice.headline(m, lang, ext) : esc(m.title);
      return '<li><span class="meta">' + esc(outletLabel(m.outlet)) + ' · ' + esc(m.date ? date(m.date) : tr("日期不详", "Date unknown")) +
        '</span>' + headline + (m.neutral ? '<span class="neutral-note">' + esc(neutral) + '</span>' : '') + '</li>';
    });
    return '<section><h3>' + covNames(lang, g) + '</h3><p class="meta">' + esc(date(g.incident) + " · " + g.place) +
      '</p><details class="cov-group"><summary>' + reports(links.length) + '</summary><ul>' + links.join("") + '</ul></details></section>';
  }

  function mount(root) {
    const dialog = root.querySelector("dialog");
    const body = dialog.querySelector(".cov-results");
    const input = dialog.querySelector("input");
    let current;
    function update() {
      const q = input.value.trim().toLowerCase();
      const items = matching(current.items, m => !q || [m.title, m.outlet, outletName(m.outlet), m.date].join(" ").toLowerCase().includes(q));
      const total = items.reduce((n, g) => n + g.stories.length, 0);
      dialog.querySelector("output").textContent = tr(items.length + " 起事件 · " + total + " 条记录",
        items.length + (items.length === 1 ? " incident" : " incidents") + " · " + total + (total === 1 ? " link" : " links"));
      body.innerHTML = items.map(reportGroup).join("") || note(tr("没有找到匹配的报道。", "No matching reports."));
      body.scrollTop = 0;
    }
    function open(title, items) {
      current = { title, items };
      dialog.querySelector("h2").textContent = title;
      input.value = "";
      update();
      dialog.showModal();
    }
    input.oninput = update;
    dialog.querySelector("button").onclick = () => dialog.close();
    dialog.addEventListener("click", e => {
      if (e.target.closest('a[href^="#/"]')) dialog.close();
      if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
    });
    root.addEventListener("click", e => {
      const btn = e.target.closest("[data-pane]");
      if (btn) {
        const pane = panes[btn.dataset.pane];
        open(pane.title, pane.items);
      }
    });
    if (view === "media") initMediaFilter(root);
    if (view === "timeline") return window.CoverageTimeline.mount(root, timeline, open);
  }

  if (!["timeline", "matrix", "media"].includes(view)) view = "table";
  const timeline = view === "timeline" && window.CoverageTimeline.build({
    groups, cutoff, dayNum, dated, tr, reports, date, esc, label, names: g => covNames(lang, g),
    button, subset, note, community, zh
  });
  const content = timeline ? timeline.html : view === "matrix" ? covMatrix() : view === "media" ? covMedia(lang) : covTables();
  const search = tr("搜索标题、媒体或日期", "Search titles, outlets or dates");
  const html = '<div class="coverage">' + overview() + covTabs(lang, view) + content +
    '<dialog class="cov-dialog" aria-labelledby="cov-title"><header><div><h2 id="cov-title"></h2><output></output></div>' +
    '<button type="button" autofocus aria-label="' + tr("关闭", "Close") + '">×</button></header>' +
    '<input type="search" aria-label="' + search + '" placeholder="' + search + '">' +
    '<div class="cov-results"></div></dialog></div>';
  return { html, h1: true, title: tr("媒体报道", "Media Coverage") + " — Asian Lives Lost to Violence", mount };
};
