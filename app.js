(function () {
  "use strict";
  var D = window.ASIAN_DATA;
  var main = document.getElementById("main");
  var NBSP = " ";

  var T = {
    en: {
      intro: function (n) { return [
        "More than " + Math.floor((n - 1) / 10) * 10 + " Asian people have been killed in the United States since 2021.",
        "They were fathers and mothers who worked hard to support entire families, sons and daughters their parents were proud of, pillars of their communities, trusted friends. They were shop owners, chefs, dentists, attorneys, photographers\u2026 Some were shot at work, in their stores, spas and trucks; some were stabbed in their homes or workplaces; some were beaten to death on the street; some were pushed in front of a train or beaten to death on a subway platform on their way home from late shifts.",
        "This site remembers their lives and records how their cases move forward."
      ]; },
      mark: "Asian Lives Lost to Violence", markShort: "Asian Lives", bless: ["May they rest in peace.", "May this society be free of violence."],
      hero: "In Memory of Asians Who Died in Violence",
      incomplete: "Incomplete Asian Victims List", link: "Incomplete Victim Stories",
      all: "All Victims", language: "Language", incident: "Incident date", coverage: "Coverage", about: "About", skip: "Skip to Content",
      died: "Died", age: "Age",
      life: "Life", lifeM: "About Him", lifeF: "About Her", what: "What Happened", updates: "Latest Updates", media: "Coverage",
      checked: "Last checked", undated: "—",
      notFound: "We could not find this page.", goHome: "Go to All Victims",
      cov_intro: ["This page records how the press reported each case: the total number of stories, which general-audience outlets (national outlets, local television and local newspapers) reported it, and which outlets followed the case with two or more stories. Asian American community outlets are listed separately.", "Separating general-audience outlets from community outlets shows whether a death reached readers beyond the Asian American community. Tracking which outlets followed a case shows whether it was reported once, when it happened, or whether the outlet came back to it with later stories. Together they help readers find the original reporting and see which newsrooms kept watching.", "Figures come from searches run through December 11, 2026, and are minimums."],
      cov_people: "By Person", cov_outlets: "By Outlet", o_loc: "Location",
      v_label: "Views", v_table: "Table", v_timeline: "Timeline", v_matrix: "Matrix", k_comm: "Community", mx_inc: "Incident",
      tl_note: "Each row is one incident; people killed in the same incident share a row. Each dot is one story, placed by how long after the incident it was published. The thin line ends at the date of our last search, December 11, 2026, so recent incidents have had less time to be covered. The time axis is not evenly spaced: the first days take up the most room. Duplicate links are counted once, and official statements and aggregators are left out, so counts can differ from the table.",
      tl_key_g: "General-audience outlet (national, local TV, local news)", tl_key_c: "Community outlet", tl_axis: "Time after the incident",
      tl_ticks: ["Day 0", "1 day", "1 week", "1 month", "6 months", "1 year", "2 years", "5 years"],
      tl_stories: function (n) { return n + (n === 1 ? " story" : " stories"); },
      tl_last: function (s) { return "last story " + s; }, tl_none: "no dated stories",
      tl_undated: function (n) { return n ? n + (n === 1 ? " story has" : " stories have") + " no exact date and " + (n === 1 ? "is" : "are") + " not shown on the timeline." : ""; },
      span: function (d) { if (d < 1) return "the same day"; if (d < 14) return d + (d === 1 ? " day" : " days") + " after"; if (d < 60) return Math.round(d / 7) + " weeks after"; if (d < 730) return Math.round(d / 30.4) + " months after"; return (d / 365).toFixed(1).replace(/\.0$/, "") + " years after"; },
      mx_note: "Each row is one incident. Each cell counts the stories we found from that type of outlet. A ● means at least one outlet of that type ran two or more stories on the incident. Counts reflect how deeply each case was searched, so read across a row rather than comparing rows. Duplicate links are counted once, and official statements and aggregators are left out.",
      mx_f: " (at least one outlet ran two or more stories)",
      v_media: "Media", md_all: "All", md_count: function (x, y) { return "Showing " + x + " of " + y + " outlets"; },
      md_search: "Search outlets", md_loc_all: "All locations", md_loc_none: "No location", md_more: "Show all outlets", md_less: "Only outlets that reported 2+ incidents", md_inc: "Incidents reported", md_fol: "Followed",
      md_note: function (n) { return "Outlets ranked by how many of the " + n + " incidents they reported. The bar shows incidents reported; the solid part is the incidents where the outlet ran two or more stories. Local outlets cover local events, so a local station reporting one or two incidents is expected; the outlets near the top are the ones that reported across places. Counts come from our searches, so they show where we found reporting, not everything an outlet has run. Duplicate links are counted once."; },
      c_name: "Name", c_stories: "Stories", c_main: "Mainstream outlets", c_followed: "Followed by", none: "None",
      o_outlet: "Outlet", o_type: "Type", o_cases: "Cases covered", o_tracked: "Cases followed",
      national: "National", local_tv: "Local TV", local_news: "Local News",
      stories: function (n) { return n + (n === 1 ? " story" : " stories"); },
      outlets: function (n) { return n + (n === 1 ? " mainstream outlet" : " mainstream outlets"); },
      about_p: [
        "On November 6, 2026, Shao Ling Huang was at work in a massage parlor in Flushing, Queens, when she was stabbed about 77 times and killed.",
        "November 6, Melbourne. Delivery rider Feng Jianming was stabbed to death.",
        "November 20, Chinatown, Manhattan. Jin Yu, 62, was killed in her own apartment.",
        "November 25, the night before Thanksgiving, Brooklyn. Jacky Liang, a chef, had worked 11 hours straight in a restaurant kitchen. On his way home, he was beaten on a subway platform and died of his injuries.",
        "The Asian American Foundation has done detailed, systematic research on anti-Asian hate. [This study](https://rootsofracism.taaf.org/) looks at the rise in anti-Asian hate incidents during the pandemic and how it relates to local economic conditions. The University of Michigan's [Virulent Hate Project](https://virulenthate.org/map/) has mapped nearly 1,000 news-reported, COVID-related incidents of anti-Asian racism in the United States in 2020. Jacky's death set off a public outcry. Grief and anger flooded social media.",
        "I wanted to do something for them, too. On NewsBank, GoFundMe and social media, I gather as much as I can about them, trying to record who they were before they became a case, before they became a topic: people at the center of rich networks of relationships. Among them were parents who held up the whole sky for their children, supports for aging parents and for relatives an ocean away, pillars for their partners, friends people could trust, valued members of their communities.",
        "This list records only those who have died. On social media, so many others tell of being cursed at, harassed, followed, beaten. They were only luckier than those on this list. They survived.",
        "If a case is missing, please contact me at yanbing.chen@wisc.edu. If you are a family member or friend and you see an error, or have any concern, please tell me directly.",
        "May they rest in peace. May this society be free of violence.",
        "— Yanbing Chen 陈彦冰"
      ],
      neutral: "Headline replaced with a description; see the link for the original.", f_label: "Filter coverage", f_hl: "Highlights", f_all: "All coverage", f_time: "Dates", f_time_all: "All dates", f_time_before: "Until his death", f_time_after: "After his death", f_type: "Type", f_type_all: "All types",
      f_more: "More filters", f_us: "U.S. outlets only", f_zh: "Chinese-language only", f_show: function (n, m) { return "Showing " + n + " of " + m + " linked reports"; },
      tv_count: "{m} articles and {n} radio or television pages are linked here; they are counted separately.", f_empty: "No linked reports match these filters.", f_undated: "Reports without a recorded date appear only under All dates.",
      t_news: "News and updates", t_victim: "About him", t_legal: "Charges and court", t_community: "Community and reaction", t_statements: "Statements", t_politics: "Politics and commentary", t_tv: "Radio and television",
      opens: "opens in a new tab",
      gal: "Photos", gal_by: function (n) { return "Photo from the fundraiser page by " + n; }, prev: "Previous photo", next: "Next photo", of: "of", hint: "Swipe or drag to see more"
    },
    zh: {
      intro: function (n) { return [
        "2021 年以来，在美国被杀害的亚裔已超过 " + Math.floor((n - 1) / 10) * 10 + " 人。",
        "他们是辛勤工作、撑起一个家的父亲或母亲，是让父母骄傲的儿子或女儿，是社区的支柱，是值得信赖的朋友。他们是店主、厨师、牙医、律师、摄影师……然而，他们有的在工作中、在门店里被枪杀；有的在家中或工作场所被刺死；有的在街头、在地铁站被殴打致死……",
        "谨以此网站纪念他们的生命，追踪案件推进。"
      ]; },
      mark: "纪念在暴力中逝去的亚裔", markShort: "亚裔生命", bless: ["愿逝者安息。", "愿这个社会不再有暴力。"],
      hero: "纪念在暴力中逝去的亚裔",
      incomplete: "不完整的亚裔受害者名单", link: "他们的故事",
      all: "全部受害者", language: "语言", incident: "事发日期", coverage: "媒体报道", about: "关于", skip: "跳到正文",
      died: "离世", age: "享年",
      life: "生平与简介", lifeM: "关于他", lifeF: "关于她", what: "如何遇害", updates: "最新进展", media: "新闻报道",
      checked: "最后核实", undated: "—",
      notFound: "找不到这个页面。", goHome: "回到全部受害者",
      cov_intro: ["本页记录媒体如何报道案件：包括案件被报道总数，哪些大众媒体（全国性媒体、地方电视台、地方报纸）报道过，哪些媒体持续追踪，这其中，亚裔社群媒体单独列出。", "区分大众媒体和社群媒体，是为了看一起死亡有没有被亚裔社群之外的读者看到；记录“持续追踪”（同一家媒体对该案刊发两篇或以上报道），是为了看一起案件是只在事发时被报道一次，还是媒体后来又回头报道。这样读者可以找到原始报道，也能看到哪些新闻机构一直在关注。", "报道数据截至 2026 年 12 月 11 日的搜索结果，数字只代表下限。"],
      cov_people: "按人物", cov_outlets: "按媒体", o_loc: "所在地",
      v_label: "视图", v_table: "表格", v_timeline: "时间线", v_matrix: "矩阵", k_comm: "亚裔社群媒体", mx_inc: "事件",
      tl_note: "每一行是一起事件，同一事件中遇害的人共用一行。每个圆点是一篇报道，位置表示它在事发后多久发表。细线延伸到我们最后一次搜索的日期（2026 年 12 月 11 日），所以越近的事件，被报道的时间越短。时间轴不是均匀的：事发后最初几天占的空间最大。重复的链接只算一次，官方声明和聚合平台不计入，所以数字可能与表格不同。",
      tl_key_g: "大众媒体（全国性、地方电视、地方新闻）", tl_key_c: "亚裔社群媒体", tl_axis: "事发后的时间",
      tl_ticks: ["当天", "1 天", "1 周", "1 个月", "6 个月", "1 年", "2 年", "5 年"],
      tl_stories: function (n) { return n + " 篇报道"; },
      tl_last: function (s) { return "最后一篇在" + s; }, tl_none: "没有带日期的报道",
      tl_undated: function (n) { return n ? n + " 篇报道没有确切日期，未显示在时间线上。" : ""; },
      span: function (d) { if (d < 1) return "事发当天"; if (d < 14) return d + " 天后"; if (d < 60) return Math.round(d / 7) + " 周后"; if (d < 730) return Math.round(d / 30.4) + " 个月后"; return (d / 365).toFixed(1).replace(/\.0$/, "") + " 年后"; },
      mx_note: "每一行是一起事件。每个格子是我们找到的、来自该类媒体的报道篇数。● 表示该类媒体中至少有一家对该事件刊发了两篇或以上报道。数字反映的是每案的搜索深度，请在同一行内比较，不要在行与行之间比较。重复链接只算一次，官方声明和聚合平台不计入。",
      mx_f: "（至少一家媒体刊发了两篇或以上）",
      v_media: "媒体", md_all: "全部", md_count: function (x, y) { return "显示 " + x + " / " + y + " 家媒体"; },
      md_search: "搜索媒体", md_loc_all: "所有地点", md_loc_none: "无地点", md_more: "显示全部媒体", md_less: "只看报道过 2 起及以上事件的媒体", md_inc: "报道过的事件", md_fol: "持续追踪",
      md_note: function (n) { return "按报道过的事件数排序（共 " + n + " 起）。横条表示报道过的事件数，实心部分是该媒体刊发了两篇或以上报道的事件数。地方媒体只报道本地的事，所以地方台只报道一两起是正常的；排在前面的是跨地区报道的媒体。数字来自我们的搜索，只代表我们找到的报道，不是媒体刊发过的全部。重复链接只算一次。"; },
      c_name: "姓名", c_stories: "报道数", c_main: "主流媒体数", c_followed: "持续跟踪", none: "无",
      o_outlet: "媒体", o_type: "类型", o_cases: "报道过的案件数", o_tracked: "持续跟踪的案件数",
      national: "全国性", local_tv: "地方电视", local_news: "地方新闻",
      stories: function (n) { return n + " 篇报道"; },
      outlets: function (n) { return n + " 家主流媒体"; },
      about_p: [
        "2026 年 11 月 6 日，Shao Ling Huang 在皇后区法拉盛一家按摩店里上班，被人连捅约 77 刀，遇害。",
        "11 月 6 日，墨尔本。送餐员 Feng Jianming 被人刺死。",
        "11 月 20 日，曼哈顿唐人街。62 岁的 Jin Yu 在自己的公寓里遇害。",
        "11 月 25 日，感恩节前夜，布鲁克林。厨师 Jacky Liang 在餐厅连轴转了 11 个小时，下班回家，在地铁站台上被人殴打致死。",
        "亚裔美国人基金会（The Asian American Foundation）对反亚裔仇恨做过细致、系统的研究。[这项研究](https://rootsofracism.taaf.org/)探讨疫情期间反亚裔仇恨事件的增加，以及它与各地经济状况的关系。密歇根大学的 [Virulent Hate Project](https://virulenthate.org/map/) 把 2020 年近1000例美国新闻报道过的、与新冠疫情有关的反亚裔种族主义事件，标在了地图上。Jacky 的遭遇点燃了舆论。悲痛，愤懑，社交媒体上的声音星火燎原。",
        "我也想为他们做点什么。在 NewsBank、GoFundMe 和各种社交媒体上，我尽可能搜集关于他们的信息，试图记录他们在变成案子、变成话题之前，作为一个有各样精彩的社会关系的人的时刻。他们当中，有孩子眼里撑起一片天的父母，有年迈的父母和远在大洋另一边的亲人的依靠，有伴侣的支柱，有朋友信赖的人，有社区里热心的一员。",
        "这份名单只记录了往生的人。社交媒体上，还有太多人讲述自己被辱骂、被骚扰、被尾随、被殴打的经历。他们只是比逝者幸运，活了下来。",
        "如果有案件没有被收录，欢迎联系我：yanbing.chen@wisc.edu。如果你是某位逝者的家属或朋友，发现了错误，或有任何顾虑，也请直接联系我。",
        "愿逝者安息。愿这个社会不再有暴力。",
        "—— 陈彦冰 Yanbing Chen"
      ],
      neutral: "标题已替换为说明文字，原标题见链接。", f_label: "筛选报道", f_hl: "精选", f_all: "全部报道", f_time: "日期", f_time_all: "全部日期", f_time_before: "他去世前", f_time_after: "他去世后", f_type: "类型", f_type_all: "全部类型",
      f_more: "更多筛选", f_us: "仅美国媒体", f_zh: "仅中文报道", f_show: function (n, m) { return "显示 " + m + " 篇可打开报道中的 " + n + " 篇"; },
      tv_count: "本页链接了 {m} 篇文字报道，另有 {n} 条广播或电视页面，两者分开计数。", f_empty: "没有符合这些筛选条件的报道。", f_undated: "没有记录日期的报道只在“全部日期”下显示。",
      t_news: "新闻与进展", t_victim: "关于他", t_legal: "指控与法庭", t_community: "社区与反响", t_statements: "声明", t_politics: "政治与评论", t_tv: "广播与电视",
      opens: "在新标签页打开",
      gal: "照片", gal_by: function (n) { return "照片来自 " + n + " 发起的筹款页"; }, prev: "上一张", next: "下一张", of: "/", hint: "左右滑动查看更多"
    }
  };

  // The CJK web font draws a curly apostrophe full-width; inside English words use a straight one.
  function tidy(s) { return String(s == null ? "" : s).replace(/(\w)\u2019(\w)/g, "$1'$2").replace(/[\u201C\u201D]/g, '"'); }
  function esc(s) {
    return tidy(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtDate(iso, lang, mode) {
    if (!iso) return T[lang].undated;
    var p = iso.split("-").map(Number);
    var loc = lang === "zh" ? "zh-CN" : "en-US";
    var opts = { timeZone: "UTC" };
    if (p.length === 1) { opts.year = "numeric"; }
    else if (p.length === 2) { opts.year = "numeric"; opts.month = "long"; }
    else { opts.year = "numeric"; opts.month = mode === "long" ? "long" : "short"; opts.day = "numeric"; }
    var d = new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1));
    return new Intl.DateTimeFormat(loc, opts).format(d);
  }

  function photoHTML(p, cls) {
    if (p.photo && p.photo.src) {
      return '<div class="photo ' + (cls || "") + '"><img src="' + esc(p.photo.src) + '" width="' + p.photo.w + '" height="' + p.photo.h + '" alt="" loading="lazy"></div>';
    }
    return '<div class="photo ' + (cls || "") + '" aria-hidden="true"></div>';
  }

  var ROT = [-5, 4, -3, 5, -4, 3];
  function gallery(lang, p) {
    var ph = p.photos || [], t = T[lang];
    if (!ph.length) return "";
    var one = ph.length === 1, h = '<section class="gallery' + (one ? " single" : "") + '" aria-roledescription="carousel" aria-label="' + esc(t.gal + ": " + p.name) + '">' +
      '<div class="g-track" tabindex="0" role="group">';
    ph.forEach(function (x, i) {
      var r = ROT[i % ROT.length];
      h += '<figure class="g-slide" data-rot="' + r + '" style="--ar:' + x.w + "/" + x.h + ";--rot:" + r + 'deg"><div class="g-pic"><img src="' + esc(x.src) + '" width="' + x.w + '" height="' + x.h + '" alt="' + esc(p.name) + '" draggable="false"' + (i > 1 ? ' loading="lazy"' : "") + '><span class="g-sheen" aria-hidden="true"></span></div></figure>';
    });
    h += '</div><div class="g-ui"><button class="g-btn g-prev" type="button" aria-label="' + esc(t.prev) + '"><span aria-hidden="true">←</span></button><div class="g-cap" aria-live="polite">';
    if (!one) h += '<span class="g-count"></span> ';
    ph.forEach(function (x, i) { h += '<span class="g-credit"' + (i ? " hidden" : "") + '>' + ext(x.url, t.gal_by(x.by)) + "</span>"; });
    h += "</div>" + '<button class="g-btn g-next" type="button" aria-label="' + esc(t.next) + '"><span aria-hidden="true">→</span></button></div>';
    return h + "</section>";
  }

  function initGalleries(lang) {
    var t = T[lang], reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    main.querySelectorAll(".gallery").forEach(function (g) {
      var track = g.querySelector(".g-track"), slides = [].slice.call(g.querySelectorAll(".g-slide")), n = slides.length;
      var cnt = g.querySelector(".g-count"), credits = g.querySelectorAll(".g-credit");
      var prev = g.querySelector(".g-prev"), next = g.querySelector(".g-next"), cur = -1, tick = false, drag = null;
      function pad() {
        var w = track.clientWidth;
        track.style.paddingLeft = Math.max(12, (w - slides[0].offsetWidth) / 2) + "px";
        track.style.paddingRight = Math.max(12, (w - slides[n - 1].offsetWidth) / 2) + "px";
      }
      function setCur(i) {
        if (i === cur) return;
        cur = i;
        if (cnt) cnt.textContent = (i + 1) + " " + t.of + " " + n;
        credits.forEach(function (c, k) { c.hidden = k !== i; });
        prev.disabled = i === 0; next.disabled = i === n - 1;
      }
      function frame() {
        tick = false;
        var half = track.clientWidth / 2, c = track.scrollLeft + half, best = 0, bd = 1e9;
        slides.forEach(function (s, i) {
          var mid = s.offsetLeft + s.offsetWidth / 2, dist = mid - c;
          if (Math.abs(dist) < bd) { bd = Math.abs(dist); best = i; }
          if (reduce) return;
          var d = Math.max(-1.2, Math.min(1.2, dist / (half + s.offsetWidth / 2))), a = Math.min(Math.abs(d), 1), rot = parseFloat(s.getAttribute("data-rot")) || 0;
          s.style.transform = "rotate(" + (rot + d * 9).toFixed(2) + "deg) scale(" + (1 - 0.14 * a).toFixed(3) + ")";
          s.style.opacity = (1 - 0.4 * a).toFixed(3);
          s.style.filter = a > 0.03 ? "blur(" + (a * 3).toFixed(2) + "px) grayscale(" + (a * 0.85).toFixed(2) + ") sepia(" + (a * 0.3).toFixed(2) + ")" : "none";
          s.querySelector("img").style.transform = "translateX(" + (-d * 5).toFixed(2) + "%) scale(1.12)";
        });
        setCur(best);
      }
      function queue() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
      function go(i) {
        i = Math.max(0, Math.min(n - 1, i)); var s = slides[i];
        track.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - track.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
      }
      track.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", function () { if (g.isConnected) { pad(); queue(); } });
      prev.addEventListener("click", function () { go(cur - 1); });
      next.addEventListener("click", function () { go(cur + 1); });
      track.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      });
      track.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0 || n < 2) return;
        drag = { x: e.clientX, left: track.scrollLeft }; track.classList.add("dragging"); track.setPointerCapture(e.pointerId);
      });
      track.addEventListener("pointermove", function (e) { if (drag) track.scrollLeft = drag.left - (e.clientX - drag.x); });
      function end() { if (!drag) return; drag = null; track.classList.remove("dragging"); go(cur); }
      track.addEventListener("pointerup", end); track.addEventListener("pointercancel", end);
      slides.forEach(function (s) {
        s.addEventListener("pointermove", function (e) {
          var r = s.getBoundingClientRect();
          s.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
          s.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
        });
      });
      pad(); track.scrollLeft = 0; frame();
      requestAnimationFrame(function () { pad(); frame(); });
    });
  }

  function ext(url, label) {
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '<span aria-hidden="true"> ↗</span></a>';
  }

  // Items are joined with commas; no dot or bar characters are used as separators.
  function joinMeta(lang, items) { return items.join(lang === "zh" ? "，" : ", "); }
  function cardMeta(lang, p) {
    var t = T[lang];
    return esc(joinMeta(lang, [lang === "zh" ? "享年" + NBSP + (p.age_zh || p.age) + NBSP + "岁" : t.age + NBSP + p.age, p.place]));
  }

  function hero(lang) {
    var t = T[lang], M = window.ASIAN_MAP, dots = "", I = t.intro(D.people.length);
    D.people.forEach(function (p, i) {
      var xy = M.dots[p.id]; if (!xy) return;
      var x = xy[0] / M.w * 100, y = xy[1] / M.h * 100;
      dots += '<li><a class="dot" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + '%" href="#/' + lang + "/p/" + p.id + '" data-name="' + esc(p.name) + '" data-meta="' + cardMeta(lang, p) + '" aria-label="' + esc(p.name) + '"></a></li>';
    });
    return '<section class="hero" aria-labelledby="hero-title"><div class="glow g1" aria-hidden="true"></div><div class="glow g2" aria-hidden="true"></div>' +
      '<div class="wrap hero-text"><h1 id="hero-title" class="hero-title">' + esc(t.hero) + '</h1></div>' +
      '<p class="reader" aria-hidden="true"><span class="reader-name"></span><span class="reader-meta"></span></p>' +
      '<div class="map"><svg viewBox="0 0 ' + M.w + " " + M.h + '" aria-hidden="true" focusable="false"><path d="' + M.d + '"/></svg><ul class="dots">' + dots + "</ul></div>" +
      '<div class="hero-side"><div class="intro">' + I.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + '</div><a class="arrow-link" href="#people" data-scroll>' + esc(lang === "en" ? t.link.charAt(0) + t.link.slice(1).toLowerCase() : t.link) + ' <span aria-hidden="true">↓</span></a></div></section>';
  }

  function home(lang) {
    var t = T[lang], years = [], by = {};
    D.people.forEach(function (p) { (by[p.year] = by[p.year] || []).push(p); if (years.indexOf(p.year) < 0) years.push(p.year); });
    var html = hero(lang) + '<div class="wrap people" id="people" tabindex="-1"><h2 class="section-title reveal">' + esc(t.incomplete) + '</h2>';
    years.forEach(function (y) {
      html += '<h3 class="year reveal">' + y + '</h3><ul class="grid">';
      by[y].forEach(function (p) {
        html += '<li><a class="card reveal" href="#/' + lang + '/p/' + p.id + '">' +
          '<span class="card-body"><span class="card-name">' + esc(p.name) + '</span>' +
          '<span class="meta">' + cardMeta(lang, p) + '</span>' +
          '<span class="how">' + esc(p.how[lang]) + '</span></span></a></li>';
      });
      html += "</ul>";
    });
    html += "</div>";
    return { title: "Asian Lives Lost to Violence", html: html, h1: true, home: true };
  }

  function person(lang, id) {
    var t = T[lang], p = D.people.filter(function (x) { return x.id === id; })[0];
    if (!p) return { title: "In Memory", html: '<h1>' + esc(t.notFound) + '</h1><p><a href="#/' + lang + '/">' + esc(t.goHome) + '</a></p>', h1: true };
    var ageTxt = lang === "zh" ? "享年" + NBSP + (p.age_zh || p.age) + NBSP + "岁" : T[lang].age + NBSP + p.age;
    var meta = '<p class="meta">' + esc(joinMeta(lang, [ageTxt, fmtDate(p.incident, lang, "long")])) + '</p><p class="meta">' + esc(p.place) + "</p>";
    var html = '<a class="back" href="#/' + lang + '/"><span aria-hidden="true">← </span>' + esc(t.all) + '</a>' +
      '<div class="person-head' + ((p.photos || []).length ? " has-gallery" : "") + '">' + gallery(lang, p) + '<div class="ph-text"><h1>' + esc(p.name) + '</h1>' + meta + '</div></div>';

    html += '<section class="section" aria-labelledby="s-life"><h2 id="s-life">' + esc(p.sex === 'F' ? t.lifeF : p.sex === 'M' ? t.lifeM : t.life) + '</h2><p>' + esc(p.life[lang]) + '</p></section>';
    html += '<section class="section" aria-labelledby="s-what"><h2 id="s-what">' + esc(t.what) + '</h2><p>' + esc(p.what[lang]) + '</p></section>';

    html += '<section class="section" aria-labelledby="s-upd"><h2 id="s-upd">' + esc(t.updates) + '</h2>' +
      '<p class="section-note">' + esc(t.checked) + " " + esc(fmtDate(p.last_checked, lang, "long")) + '</p><ol class="updates">';
    p.updates.forEach(function (u) {
      html += '<li><time datetime="' + esc(u.date) + '">' + esc(fmtDate(u.date, lang, "long")) + '</time><div><p>' + esc(u[lang]) + '</p><span class="src">' + ext(u.src.url, u.src.label) + '</span></div></li>';
    });
    html += "</ol></section>";

    var tl = p.tally, filt = p.media.some(function (m) { return m.type; });
    function mediaItem(m) {
      return '<li' + (filt ? ' data-type="' + esc(m.type || "") + '" data-hl="' + (m.hl ? 1 : 0) + '" data-us="' + (m.us ? 1 : 0) + '" data-lang="' + esc(m.lang || "en") + '" data-date="' + esc(m.date || "") + '"' : "") + '><time' + (m.date ? ' datetime="' + esc(m.date) + '"' : "") + '>' + esc(fmtDate(m.date, lang, "short")) + '</time><div><span class="outlet">' + esc(m.outlet) + '</span>' + ext(m.url, m.title) + (m.neutral ? '<span class="neutral-note">' + esc(t.neutral) + '</span>' : "") + '</div></li>';
    }
    html += '<section class="section" aria-labelledby="s-media"><h2 id="s-media">' + esc(t.media) + '</h2>' +
      '<p class="section-note">' + esc(joinMeta(lang, [t.stories(tl.total), t.outlets(tl.mainstream)])) + '</p>';
    if (p.archive) html += '<p class="section-note archive-note">' + esc(p.archive[lang]) + '</p>';
    var tvN = p.media.filter(function (m) { return m.type === "tv"; }).length;
    if (tvN) html += '<p class="section-note">' + esc(t.tv_count.replace("{n}", tvN).replace("{m}", p.media.length - tvN)) + '</p>';
    if (filt) {
      var types = ["news", "victim", "legal", "community", "statements", "politics", "tv"];
      html += '<div class="cov-filter" data-died="' + esc(p.died || "") + '" role="group" aria-label="' + esc(t.f_label) + '">' +
        '<div class="seg" role="tablist"><button type="button" class="seg-btn on" data-view="hl" aria-pressed="true">' + esc(t.f_hl) + '</button><button type="button" class="seg-btn" data-view="all" aria-pressed="false">' + esc(t.f_all) + '</button></div>' +
        '<div class="cov-opts" hidden>' +
        '<label>' + esc(t.f_time) + ' <select data-f="time"><option value="all">' + esc(t.f_time_all) + '</option><option value="before">' + esc(t.f_time_before) + '</option><option value="after">' + esc(t.f_time_after) + '</option></select></label>' +
        '<label>' + esc(t.f_type) + ' <select data-f="type"><option value="">' + esc(t.f_type_all) + '</option>' + types.map(function (k) { return '<option value="' + k + '">' + esc(t["t_" + k]) + '</option>'; }).join("") + '</select></label>' +
        '<details class="more"><summary>' + esc(t.f_more) + '</summary><label class="chk"><input type="checkbox" data-f="us"> ' + esc(t.f_us) + '</label><label class="chk"><input type="checkbox" data-f="zh"> ' + esc(t.f_zh) + '</label></details>' +
        '</div><p class="section-note cov-count" aria-live="polite"></p></div>';
    }
    html += '<ul class="links"' + (filt ? ' id="cov-list"' : "") + '>';
    p.media.forEach(function (m) { html += mediaItem(m); });
    html += '</ul>' + (filt ? '<p class="empty" id="cov-empty" hidden>' + esc(t.f_empty) + '</p><p class="section-note" id="cov-undated" hidden>' + esc(t.f_undated) + '</p>' : "") + "</section>";
    return { title: p.name + " — Asian Lives Lost to Violence", html: html, h1: true };
  }

  var OUTLET_INFO = {"NBC Los Angeles": {"n": "NBC Los Angeles (KNBC)", "l": "Los Angeles, CA"}, "ABC7 NY": {"n": "ABC7 New York (WABC-TV)", "l": "New York, NY"}, "CBS New York": {"n": "CBS New York (WCBS-TV)", "l": "New York, NY"}, "Fox LA": {"n": "FOX 11 Los Angeles (KTTV)", "l": "Los Angeles, CA"}, "FOX 5 New York": {"n": "FOX 5 New York (WNYW)", "l": "New York, NY"}, "KTVU": {"n": "KTVU FOX 2", "l": "Oakland, CA"}, "ABC7 Los Angeles": {"n": "ABC7 Los Angeles (KABC-TV)", "l": "Los Angeles, CA"}, "ABC7": {"n": "ABC7 Los Angeles (KABC-TV)", "l": "Los Angeles, CA"}, "ABC7 San Francisco": {"n": "ABC7 San Francisco (KGO-TV)", "l": "San Francisco, CA"}, "CBS Los Angeles": {"n": "CBS Los Angeles (KCBS-TV)", "l": "Los Angeles, CA"}, "NBC New York": {"n": "NBC New York (WNBC)", "l": "New York, NY"}, "Atlanta News First": {"n": "Atlanta News First (WANF)", "l": "Atlanta, GA"}, "ABC7 Chicago": {"n": "ABC7 Chicago (WLS-TV)", "l": "Chicago, IL"}, "CBS News Bay Area": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "CBS Bay Area": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "CBS San Francisco": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "FOX 5 Atlanta": {"n": "FOX 5 Atlanta (WAGA-TV)", "l": "Atlanta, GA"}, "ABC11": {"n": "ABC11 (WTVD)", "l": "Raleigh-Durham, NC"}, "ABC30": {"n": "ABC30 (KFSN-TV)", "l": "Fresno, CA"}, "ABC4": {"n": "ABC4 (KTVX)", "l": "Salt Lake City, UT"}, "CBS Chicago": {"n": "CBS Chicago (WBBM-TV)", "l": "Chicago, IL"}, "CBS Sacramento": {"n": "CBS Sacramento (KOVR)", "l": "Sacramento, CA"}, "FOX 13 Salt Lake City": {"n": "FOX 13 Salt Lake City (KSTU)", "l": "Salt Lake City, UT"}, "KSAT": {"n": "KSAT 12", "l": "San Antonio, TX"}, "WAVY": {"n": "WAVY-TV (NBC 10)", "l": "Portsmouth, VA"}, "WAVY (WNCN)": {"n": "WAVY-TV (NBC 10), story from WNCN", "l": "Portsmouth, VA"}, "WGNO": {"n": "WGNO (ABC 26)", "l": "New Orleans, LA"}, "WTKR": {"n": "WTKR (News 3)", "l": "Norfolk, VA"}, "6abc": {"n": "6abc (WPVI-TV)", "l": "Philadelphia, PA"}, "ABC10": {"n": "ABC10 (KXTV)", "l": "Sacramento, CA"}, "FOX 26 Houston": {"n": "FOX 26 Houston (KRIV)", "l": "Houston, TX"}, "FOX 5 DC": {"n": "FOX 5 DC (WTTG)", "l": "Washington, DC"}, "FOX26 Fresno": {"n": "FOX26 Fresno (KMPH-TV)", "l": "Fresno, CA"}, "FOX40": {"n": "FOX40 (KTXL)", "l": "Sacramento, CA"}, "Fox 32 Chicago": {"n": "FOX 32 Chicago (WFLD)", "l": "Chicago, IL"}, "KCRA": {"n": "KCRA 3", "l": "Sacramento, CA"}, "KRON4": {"n": "KRON4", "l": "San Francisco, CA"}, "KTLA": {"n": "KTLA 5", "l": "Los Angeles, CA"}, "NBC Bay Area": {"n": "NBC Bay Area (KNTV)", "l": "San Jose, CA"}, "NBC Chicago": {"n": "NBC 5 Chicago (WMAQ-TV)", "l": "Chicago, IL"}, "NY1": {"n": "NY1 (Spectrum News)", "l": "New York, NY"}, "PIX11": {"n": "PIX11 (WPIX)", "l": "New York, NY"}, "TMJ4": {"n": "TMJ4 (WTMJ-TV)", "l": "Milwaukee, WI"}, "WRDW": {"n": "WRDW (News 12)", "l": "Augusta, GA"}, "amNY": {"n": "amNewYork (amNY)", "l": "New York, NY"}, "Atlanta Journal-Constitution": {"n": "Atlanta Journal-Constitution", "l": "Atlanta, GA"}, "New York Post": {"n": "New York Post", "l": "New York, NY"}, "QNS": {"n": "QNS.com", "l": "Queens, NY"}, "Stocktonia": {"n": "Stocktonia", "l": "Stockton, CA"}, "New York Daily News": {"n": "New York Daily News", "l": "New York, NY"}, "WABE": {"n": "WABE (public radio)", "l": "Atlanta, GA"}, "1010 WINS (Audacy)": {"n": "1010 WINS radio (Audacy)", "l": "New York, NY"}, "Astoria Post": {"n": "Astoria Post", "l": "Astoria, NY"}, "Berkeley Scanner": {"n": "Berkeley Scanner", "l": "Berkeley, CA"}, "City News Service (KFI)": {"n": "City News Service, via KFI AM 640", "l": "Los Angeles, CA"}, "Dallas Morning News": {"n": "The Dallas Morning News", "l": "Dallas, TX"}, "Deseret News": {"n": "Deseret News", "l": "Salt Lake City, UT"}, "Easy Reader": {"n": "Easy Reader", "l": "Hermosa Beach, CA"}, "Elk Grove Citizen": {"n": "Elk Grove Citizen", "l": "Elk Grove, CA"}, "GV Wire": {"n": "GV Wire", "l": "Fresno, CA"}, "Honolulu Star-Advertiser": {"n": "Honolulu Star-Advertiser", "l": "Honolulu, HI"}, "KERA News": {"n": "KERA News (public radio)", "l": "Dallas, TX"}, "KERA News (via HPPR)": {"n": "KERA News, via High Plains Public Radio", "l": "Dallas, TX"}, "Axios Dallas": {"n": "Axios Dallas", "l": "Dallas, TX"}, "KNX News": {"n": "KNX News (radio)", "l": "Los Angeles, CA"}, "KSL": {"n": "KSL News", "l": "Salt Lake City, UT"}, "KSL NewsRadio": {"n": "KSL NewsRadio", "l": "Salt Lake City, UT"}, "KUOW": {"n": "KUOW (public radio)", "l": "Seattle, WA"}, "LA Magazine": {"n": "Los Angeles Magazine", "l": "Los Angeles, CA"}, "Los Angeles Times (via AOL)": {"n": "Los Angeles Times (via AOL)", "l": "Los Angeles, CA"}, "MB News": {"n": "MB News", "l": "Manhattan Beach, CA"}, "MyNewsLA": {"n": "MyNewsLA.com", "l": "Los Angeles, CA"}, "Our Town Downtown": {"n": "Our Town Downtown", "l": "New York, NY"}, "Patch": {"n": "Patch (East Harlem)", "l": "New York, NY"}, "SFist": {"n": "SFist", "l": "San Francisco, CA"}, "San Francisco Chronicle": {"n": "San Francisco Chronicle", "l": "San Francisco, CA"}, "Salt Lake Tribune": {"n": "The Salt Lake Tribune", "l": "Salt Lake City, UT"}, "South Florida Sun-Sentinel": {"n": "South Florida Sun-Sentinel", "l": "Fort Lauderdale, FL"}, "The Fayetteville Observer (via Yahoo)": {"n": "The Fayetteville Observer (via Yahoo)", "l": "Fayetteville, NC"}, "WWL (Audacy)": {"n": "WWL radio (Audacy)", "l": "New Orleans, LA"}, "WXRT (Audacy)": {"n": "WXRT 93.1 FM (Audacy)", "l": "Chicago, IL"}, "Westside Spirit": {"n": "Westside Spirit", "l": "New York, NY"}};
  var OUTLET_FULL = {"AP": "Associated Press (AP)", "SCMP": "South China Morning Post (SCMP)", "NPR": "NPR (National Public Radio)", "AP via PBS NewsHour": "Associated Press, via PBS NewsHour", "Associated Press (via FOX19)": "Associated Press, via FOX19 Cincinnati", "Associated Press (via KTAR)": "Associated Press, via KTAR Phoenix"};
  function outletName(name) { var o = OUTLET_INFO[name]; return o ? o.n : (OUTLET_FULL[name] || name); }
  function outletLoc(name) { var o = OUTLET_INFO[name]; return o ? o.l : ""; }
  function outletLabel(name) { var l = outletLoc(name); return outletName(name) + (l ? ", " + l : ""); }

  function covTables(lang) {
    var t = T[lang], html = "";
    html += '<div class="table-wrap"><table><caption>' + esc(t.cov_people) + '</caption><thead><tr><th scope="col">' + esc(t.c_name) +
      '</th><th scope="col" class="num">' + esc(t.c_stories) + '</th><th scope="col" class="num">' + esc(t.c_main) + '</th><th scope="col">' + esc(t.c_followed) + '</th></tr></thead><tbody>';
    D.people.forEach(function (p) {
      html += '<tr><td><a href="#/' + lang + '/p/' + p.id + '">' + esc(p.name) + '</a></td><td class="num">' + p.tally.total + '</td><td class="num">' + p.tally.mainstream + '</td><td>' + esc(p.tally.tracked.map(outletLabel).join("; ") || t.none) + '</td></tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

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
    var t = T[lang], items = [["table", t.v_table, ""], ["timeline", t.v_timeline, "/timeline"], ["matrix", t.v_matrix, "/matrix"], ["media", t.v_media, "/media"]];
    return '<nav class="cov-views" aria-label="' + esc(t.v_label) + '">' + items.map(function (i) {
      return '<a href="#/' + lang + '/coverage' + i[2] + '"' + (i[0] === view ? ' aria-current="page"' : "") + ">" + esc(i[1]) + "</a>";
    }).join("") + "</nav>";
  }
  function covTimeline(lang) {
    var t = T[lang], gs = covGroups(), asof = dayNum(D.generated), max = 1, undated = 0;
    gs.forEach(function (g) { g.start = dayNum(g.incident); g.end = Math.max(0, asof - g.start); if (g.end > max) max = g.end; });
    function pos(d) { return Math.log(d + 1) / Math.log(max + 1) * 100; }
    var steps = [0, 1, 7, 30, 182, 365, 730, 1825], ticks = "", axis = "";
    steps.forEach(function (d, i) {
      if (d > max) return;
      var x = pos(d);
      ticks += '<b class="tl-tick" style="left:' + x.toFixed(2) + '%"></b>';
      axis += '<span class="' + (x < 2 ? "is-first" : x > 92 ? "is-last" : "") + '" style="left:' + x.toFixed(2) + '%">' + esc(t.tl_ticks[i]) + "</span>";
    });
    var rows = gs.map(function (g) {
      var dots = "", last = -1;
      g.stories.forEach(function (m) {
        if (!m.date || m.date.length !== 10) { undated++; return; }
        var d = Math.max(0, dayNum(m.date) - g.start); if (d > last) last = d;
        dots += '<i class="tl-dot' + (m.kind === "community" ? " c" : "") + '" style="left:' + pos(d).toFixed(2) + '%"></i>';
      });
      var stat = t.tl_stories(g.stories.length) + " · " + (last >= 0 ? t.tl_last(t.span(last)) : t.tl_none);
      return '<li class="tl-row"><div class="tl-label"><span class="tl-names">' + covNames(lang, g) + '</span><span class="meta">' + esc(g.place + " · " + g.incident) + '</span><span class="meta">' + esc(stat) +
        '</span></div><div class="tl-track" aria-hidden="true">' + ticks + '<i class="tl-line" style="width:' + pos(g.end).toFixed(2) + '%"></i>' + dots + "</div></li>";
    }).join("");
    return '<p class="cov-note">' + esc(t.tl_note) + '</p>' +
      '<p class="cov-key"><span><i class="tl-dot key"></i>' + esc(t.tl_key_g) + '</span><span><i class="tl-dot key c"></i>' + esc(t.tl_key_c) + '</span></p>' +
      '<div class="tl-wrap"><div class="tl-axis" aria-hidden="true"><div class="tl-axis-pad">' + esc(t.tl_axis) + '</div><div class="tl-axis-track">' + axis + '</div></div><ol class="tl">' + rows + "</ol></div>" +
      '<p class="cov-note">' + esc(t.tl_undated(undated)) + "</p>";
  }
  function covMatrix(lang) {
    var t = T[lang], gs = covGroups();
    var head = '<tr><th scope="col">' + esc(t.mx_inc) + "</th>" + COV_KINDS.map(function (k) { return '<th scope="col" class="mx">' + esc(t[k === "community" ? "k_comm" : k]) + "</th>"; }).join("") + "</tr>";
    var body = gs.map(function (g) {
      var cells = COV_KINDS.map(function (k) {
        var by = {}, n = 0, f = false;
        g.stories.forEach(function (m) { if (m.kind !== k) return; n++; var o = outletName(m.outlet); by[o] = (by[o] || 0) + 1; if (by[o] >= 2) f = true; });
        var tier = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3;
        return '<td class="mx m' + tier + '">' + (n ? n + (f ? '<span class="mx-f" aria-hidden="true"> ●</span><span class="sr">' + esc(t.mx_f) + "</span>" : "") : '<span aria-hidden="true">—</span><span class="sr">0</span>') + "</td>";
      }).join("");
      return '<tr><th scope="row"><span class="tl-names">' + covNames(lang, g) + '</span><span class="meta">' + esc(g.place + " · " + g.incident) + "</span></th>" + cells + "</tr>";
    }).join("");
    return '<p class="cov-note">' + esc(t.mx_note) + '</p><div class="table-wrap"><table class="mx-table"><caption class="sr">' + esc(t.v_matrix) + "</caption><thead>" + head + "</thead><tbody>" + body + "</tbody></table></div>";
  }

  function covMedia(lang) {
    var t = T[lang], gs = covGroups(), by = {}, list = [];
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
      var type = o.kind === "community" ? t.k_comm : t[o.kind];
      return '<tr data-n="' + esc(o.name.toLowerCase()) + '" data-kind="' + o.kind + '" data-st="' + esc(o.st) + '" data-loc="' + esc(o.loc) + '" data-type="' + esc(type) + '" data-inc="' + o.inc + '" data-fol="' + o.fol + '" data-stories="' + o.stories + '"><td>' + esc(o.name) + "</td><td>" + esc(type) + "</td><td>" + esc(o.loc || "—") + '</td><td class="md-bar"><span class="bar" aria-hidden="true"><i style="width:' + (o.inc / N * 100).toFixed(1) + '%"></i><i class="f" style="width:' + (o.fol / N * 100).toFixed(1) + '%"></i></span><span class="md-n">' + o.inc + '</span></td><td class="num">' + o.fol + '</td><td class="num">' + o.stories + "</td></tr>";
    }).join("");
    return '<p class="cov-note">' + esc(t.md_note(N)) + '</p><div class="md-ctl"><div class="cov-chips" role="group" aria-label="' + esc(t.o_type) + '">' + chips + "</div>" +
      '<div class="md-fields"><label><span class="sr">' + esc(t.md_search) + '</span><input type="search" class="md-q" placeholder="' + esc(t.md_search) + '" autocomplete="off"></label><label><span class="sr">' + esc(t.o_loc) + '</span><select class="md-loc">' + opts + "</select></label></div>" +
      '<p class="md-line"><span class="md-count" aria-live="polite"></span><button type="button" class="md-more"></button></p></div>' +
      '<div class="table-wrap"><table class="md-table"><caption class="sr">' + esc(t.v_media) + "</caption><thead><tr>" + th("n", t.o_outlet) + th("type", t.o_type) + th("loc", t.o_loc) + th("inc", t.md_inc, "", true) + th("fol", t.md_fol, "num") + th("stories", t.c_stories, "num") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }
  function initMediaFilter(lang) {
    var box = main.querySelector(".md-ctl"); if (!box) return;
    var tbody = main.querySelector(".md-table tbody"), rows = [].slice.call(tbody.children), ths = [].slice.call(main.querySelectorAll(".md-table th[data-key]"));
    var cnt = box.querySelector(".md-count"), more = box.querySelector(".md-more"), qi = box.querySelector(".md-q"), sel = box.querySelector(".md-loc"), t = T[lang];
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

  function coverage(lang, view) {
    var t = T[lang];
    view = view === "timeline" || view === "matrix" || view === "media" ? view : "table";
    var html = '<div class="prose"><h1>' + esc(t.coverage) + '</h1>' + t.cov_intro.map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</div>' + covTabs(lang, view);
    html += view === "timeline" ? covTimeline(lang) : view === "matrix" ? covMatrix(lang) : view === "media" ? covMedia(lang) : covTables(lang);
    return { title: t.coverage + " — Asian Lives Lost to Violence", html: html, h1: true };
  }

  function about(lang) {
    var t = T[lang];
    return { title: t.about + " — Asian Lives Lost to Violence", html: '<div class="prose"><h1>' + esc(t.about) + '</h1>' + t.about_p.map(function (s) { return "<p>" + esc(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1<span aria-hidden="true"> ↗</span></a>').replace(/([A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[a-z]{2,})/, '<a href="mailto:$1">$1</a>') + "</p>"; }).join("") + "</div>", h1: true };
  }

  function initCoverageFilter(lang) {
    var box = main.querySelector(".cov-filter"); if (!box) return;
    var list = main.querySelector("#cov-list"), items = [].slice.call(list.children), t = T[lang];
    var died = box.getAttribute("data-died"), view = "hl";
    var opts = box.querySelector(".cov-opts"), cnt = box.querySelector(".cov-count"), empty = main.querySelector("#cov-empty"), undated = main.querySelector("#cov-undated");
    function val(n) { var e = box.querySelector('[data-f="' + n + '"]'); return e.type === "checkbox" ? e.checked : e.value; }
    function apply() {
      var tm = val("time"), ty = val("type"), us = val("us"), zh = val("zh"), shown = 0, hasUndated = false;
      items.forEach(function (li) {
        var d = li.getAttribute("data-date"), ok = true;
        if (view === "hl") ok = li.getAttribute("data-hl") === "1";
        else {
          if (tm !== "all") { if (!d) { ok = false; hasUndated = true; } else if (tm === "before") ok = d <= died; else ok = d > died; }
          if (ok && ty && li.getAttribute("data-type") !== ty) ok = false;
          if (ok && us && li.getAttribute("data-us") !== "1") ok = false;
          if (ok && zh && li.getAttribute("data-lang") !== "zh") ok = false;
        }
        li.hidden = !ok; if (ok) shown++;
      });
      cnt.textContent = view === "hl" ? "" : t.f_show(shown, items.length);
      empty.hidden = shown > 0; undated.hidden = !(view === "all" && hasUndated);
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".seg-btn"); if (!b) return;
      view = b.getAttribute("data-view");
      [].forEach.call(box.querySelectorAll(".seg-btn"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      opts.hidden = view === "hl"; apply();
    });
    box.addEventListener("change", apply);
    apply();
  }

  function syncScrolled() { document.body.classList.toggle("scrolled", window.scrollY > 24); }
  var io = null;
  function observeReveals() {
    var els = main.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
  }
  window.addEventListener("scroll", syncScrolled, { passive: true });

  var first = true, homeY = null, wasHome = false, backToList = false;
  function render() {
    if (wasHome) homeY = window.scrollY;
    var h = location.hash || "";
    if (h.indexOf("#/") !== 0) { if (!first) return; h = ""; }
    var m = h.match(/^#\/(en|zh)(?:\/(.*))?$/);
    if (!m) { location.replace("#/en/"); return; }
    var lang = m[1], rest = (m[2] || "").replace(/\/+$/, ""), seg = rest.split("/");
    var page;
    if (rest === "") page = home(lang);
    else if (seg[0] === "p" && seg[1]) page = person(lang, seg[1]);
    else if (seg[0] === "coverage") page = coverage(lang, seg[1]);
    else if (seg[0] === "about") page = about(lang);
    else page = person(lang, "");

    var t = T[lang];
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    main.innerHTML = page.html;
    main.className = page.home ? "" : "wrap pad";
    document.body.classList.toggle("is-home", !!page.home);
    syncScrolled();
    observeReveals();
    initCoverageFilter(lang);
    initMediaFilter(lang);
    initGalleries(lang);
    document.title = page.title;
    (window.dataLayer = window.dataLayer || []).push({ event: "virtual_page_view", page_path: "/" + rest, page_location: location.href, page_title: page.title, page_language: lang });
    document.querySelector('[data-home]').setAttribute("href", "#/" + lang + "/");
    document.querySelector('[data-skip]').textContent = t.skip;
    var nc = document.querySelector('[data-nav="coverage"]'), na = document.querySelector('[data-nav="about"]');
    nc.textContent = t.coverage; na.textContent = t.about;
    nc.setAttribute("href", "#/" + lang + "/coverage"); na.setAttribute("href", "#/" + lang + "/about");
    [nc, na].forEach(function (a) { a.removeAttribute("aria-current"); });
    if (seg[0] === "coverage") nc.setAttribute("aria-current", "page");
    if (seg[0] === "about") na.setAttribute("aria-current", "page");
    var path = rest ? "/" + rest : "/";
    document.querySelector("[data-lang-label]").textContent = t.language;
    document.querySelector("[data-home]").innerHTML = '<span class="wm-l">' + esc(t.mark) + '</span><span class="wm-s">' + esc(t.markShort) + "</span>";
    var foot = document.querySelector("[data-foot]"); if (foot) foot.innerHTML = "<span>" + esc(t.bless[0]) + "</span><span>" + esc(t.bless[1]) + "</span>";
    document.querySelectorAll("[data-lang-link]").forEach(function (l) {
      var code = l.getAttribute("data-lang-link");
      l.setAttribute("href", "#/" + code + path);
      if (code === lang) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
    });
    var dd = document.querySelector("[data-lang]"); if (dd) dd.removeAttribute("open");
    if (!first) {
      var restore = page.home && backToList && homeY !== null;
      window.scrollTo(0, restore ? homeY : 0);
      var target = restore ? main : (main.querySelector("h1") || main);
      target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true });
    }
    backToList = false; wasHome = !!page.home;
    first = false;
    if (page.home) initHero();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-skip]");
    if (a) { e.preventDefault(); main.setAttribute("tabindex", "-1"); main.focus(); return; }
    var sc = e.target.closest && e.target.closest("[data-scroll]");
    if (sc) {
      e.preventDefault();
      var narrowNow = window.matchMedia && window.matchMedia("(max-width: 52rem)").matches;
      var tgt = (narrowNow && main.querySelector(".map")) || document.getElementById("people");
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tgt.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (tgt.id === "people") tgt.focus({ preventScroll: true });
    }
  });
  document.addEventListener("click", function (e) {
    var dd = document.querySelector("[data-lang]");
    if (dd && dd.hasAttribute("open") && !dd.contains(e.target)) dd.removeAttribute("open");
  });
  document.addEventListener("keydown", function (e) {
    var dd = document.querySelector("[data-lang]");
    if (e.key === "Escape" && dd && dd.hasAttribute("open")) { dd.removeAttribute("open"); dd.querySelector("summary").focus(); }
  });

  var introPlayed = false;
  function initHero() {
    var dotsEl = main.querySelector(".dots"); if (!dotsEl) return;
    var list = [].slice.call(dotsEl.querySelectorAll(".dot"));
    var rName = main.querySelector(".reader-name"), rMeta = main.querySelector(".reader-meta");
    var touch = window.matchMedia && window.matchMedia("(hover: none)").matches;
    function show(a) {
      list.forEach(function (d) { d.classList.toggle("on", d === a); });
      dotsEl.classList.toggle("has-on", !!a);
      rName.textContent = a ? a.getAttribute("data-name") : "";
      rMeta.textContent = a ? a.getAttribute("data-meta") : "";
      rName.parentNode.classList.toggle("show", !!a);
    }

    // narrow screens have no hover, so the map names one person every 3 seconds, in random order, and starts over when all have been shown
    var cycleOn = false, paused = false, mapVisible = true, deck = [], lastShown = null, resumeAt = 0;
    function nextPerson() {
      if (!deck.length) {
        deck = list.slice();
        for (var k = deck.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), tmp = deck[k]; deck[k] = deck[r]; deck[r] = tmp; }
        if (deck.length > 1 && deck[deck.length - 1] === lastShown) { deck.unshift(deck.pop()); }
      }
      lastShown = deck.pop(); return lastShown;
    }
    function startCycle() {
      var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var narrowNow = window.matchMedia && window.matchMedia("(max-width: 52rem)").matches;
      if (cycleOn || still || !narrowNow || !list.length) return;
      cycleOn = true;
      var mapEl = main.querySelector(".map");
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { mapVisible = es[0].isIntersecting; }, { threshold: 0.45 }).observe(mapEl);
      function tick() {
        if (!document.body.contains(dotsEl)) { clearInterval(timer); return; }
        if (document.hidden || !mapVisible || paused || Date.now() < resumeAt) return;
        show(nextPerson());
      }
      var timer = setInterval(tick, 3000);
      show(nextPerson());
      // a tap on a dot, or on the map, hands control to the reader for a while
      dotsEl.addEventListener("click", function () { resumeAt = Date.now() + 9000; });
    }
    dotsEl.addEventListener("mouseover", function (e) { var a = e.target.closest(".dot"); if (a) show(a); });
    dotsEl.addEventListener("mouseleave", function () { show(null); });
    dotsEl.addEventListener("focusin", function (e) { var a = e.target.closest(".dot"); if (a) show(a); });
    dotsEl.addEventListener("focusout", function () { show(null); });
    // on touch screens the first tap names the person, the second opens the page
    dotsEl.addEventListener("click", function (e) {
      var a = e.target.closest(".dot");
      if (a && touch && !a.classList.contains("on")) { e.preventDefault(); show(a); }
    });

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (introPlayed || reduce || !list[0].animate) { introPlayed = true; startCycle(); return; }
    introPlayed = true;

    // on narrow screens the map sits below the intro, so its animation starts when it scrolls into view
    var map0 = main.querySelector(".map");
    var narrow = window.matchMedia && window.matchMedia("(max-width: 52rem)").matches;
    if (narrow && "IntersectionObserver" in window) {
      dotsEl.classList.add("pre"); map0.classList.add("pre");
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); dotsEl.classList.remove("pre"); map0.classList.remove("pre"); play(); }
      }, { threshold: 0.45 });
      io.observe(map0);
    } else play();
    function play() {
    var map = main.querySelector(".map"), mr = map.getBoundingClientRect();
    var n = list.length, cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
    var gap = Math.max(14, Math.min(26, mr.width * 0.024));
    var cx = mr.left + mr.width / 2, cy = mr.top + mr.height / 2;
    var STEP_IN = 26, HOLD = 420, STEP_OUT = 30, FLY = 1050, APPEAR = 220;
    var flyStart0 = (n - 1) * STEP_IN + APPEAR + HOLD;
    var TOTAL = flyStart0 + (n - 1) * STEP_OUT + FLY;
    var cool = "rgb(226, 230, 240)", coolGlow = "0 0 0.6rem 0.05rem rgba(226,230,240,0.25)";
    var warm = "rgb(255, 184, 104)", warmGlow = "0 0 0.9rem 0.1rem rgba(255,184,104,0.35)";
    var anims = [];
    dotsEl.classList.add("intro");
    list.forEach(function (d, i) {
      var r = d.getBoundingClientRect(), px = r.left + r.width / 2, py = r.top + r.height / 2;
      var row = Math.floor(i / cols), col = i % cols;
      var inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
      var gx = cx + (col - (inRow - 1) / 2) * gap, gy = cy + (row - (rows - 1) / 2) * gap;
      var T0 = "translate(" + (gx - px).toFixed(1) + "px," + (gy - py).toFixed(1) + "px)";
      var tIn = i * STEP_IN, tFly = flyStart0 + i * STEP_OUT;
      var f = function (t) { return Math.min(1, t / TOTAL); };
      var frames = [
        { offset: 0, opacity: 0, transform: T0 + " scale(0.4)", backgroundColor: cool, boxShadow: coolGlow },
        { offset: f(tIn), opacity: 0, transform: T0 + " scale(0.4)", backgroundColor: cool, boxShadow: coolGlow, easing: "ease-out" },
        { offset: f(tIn + APPEAR), opacity: 1, transform: T0 + " scale(1)", backgroundColor: cool, boxShadow: coolGlow },
        { offset: f(tFly), opacity: 1, transform: T0 + " scale(1)", backgroundColor: cool, boxShadow: coolGlow, easing: "cubic-bezier(0.25, 0.6, 0.3, 1)" },
        { offset: f(tFly + FLY), opacity: 1, transform: "translate(0,0) scale(1)", backgroundColor: warm, boxShadow: warmGlow },
        { offset: 1, opacity: 1, transform: "translate(0,0) scale(1)", backgroundColor: warm, boxShadow: warmGlow }
      ];
      anims.push(d.animate(frames, { duration: TOTAL, fill: "both" }));
    });
    var svg = map.querySelector("svg");
    anims.push(svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-out", fill: "backwards" }));
    function done() {
      dotsEl.classList.remove("intro"); startCycle();
      anims.forEach(function (x) { try { x.cancel(); } catch (e) {} });
      document.removeEventListener("click", skip); document.removeEventListener("keydown", skip);
    }
    function skip() { done(); }
    anims[0].finished.then(function () { if (dotsEl.classList.contains("intro")) done(); }, function () {});
    document.addEventListener("click", skip, { once: true });
    document.addEventListener("keydown", skip, { once: true });
      }
  }
  // "All Victims" returns to where the list was left, not to the top
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a.back")) backToList = true; });
  window.addEventListener("hashchange", render);
  render();
})();
