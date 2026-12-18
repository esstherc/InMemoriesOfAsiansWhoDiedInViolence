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
        "This site remembers their lives and records how their cases move forward.",
        "The biographical details and case accounts on this site are based on news reports and GoFundMe pages."
      ]; },
      mark: "Asian Lives Lost to Violence", markShort: "Asian Lives", bless: ["May they rest in peace.", "May this society be free of violence."],
      hero: "In Memory of Asians Who Died in Violence",
      incomplete: "Incomplete Asian Victims List", link: "Incomplete Victim Stories",
      all: "All Victims", language: "Language", incident: "Incident date", coverage: "Coverage", about: "About", skip: "Skip to Content",
      died: "Died", age: "Age",
      life: "Life", lifeM: "About Him", lifeF: "About Her", what: "What Happened", updates: "Latest Updates", media: "Coverage",
      checked: "Last checked", undated: "—",
      notFound: "We could not find this page.", goHome: "Go to All Victims",
      stories: function (n) { return n + (n === 1 ? " report" : " reports"); },
      outlets: function (n) { return n + (n === 1 ? " general-audience outlet" : " general-audience outlets"); },
      about_p: [
        "On November 6, 2026, Shao Ling Huang was at work in a massage parlor in Flushing, Queens, when she was stabbed about 77 times and killed.",
        "November 6, Melbourne. Delivery rider Feng Jianming was stabbed to death.",
        "November 20, Chinatown, Manhattan. Jinhua Yu, 62, was killed in her own apartment.",
        "November 25, the night before Thanksgiving, Brooklyn. Jacky Liang, a chef, had worked 11 hours straight in a restaurant kitchen. On his way home, he was beaten on a subway platform and died of his injuries.",
        "The Asian American Foundation has done detailed, systematic research on anti-Asian hate. [This study](https://rootsofracism.taaf.org/) looks at the rise in anti-Asian hate incidents during the pandemic and how it relates to local economic conditions. The University of Michigan's [Virulent Hate Project](https://virulenthate.org/map/) has mapped nearly 1,000 news-reported, COVID-related incidents of anti-Asian racism in the United States in 2020. Jacky's death set off a public outcry. Grief and anger flooded social media.",
        "I wanted to do something for them, too. On NewsBank, GoFundMe and social media, I gather as much as I can about them, trying to record who they were before they became a case, before they became a topic: people at the center of rich networks of relationships. Among them were parents who held up the whole sky for their children, supports for aging parents and for relatives an ocean away, pillars for their partners, friends people could trust, valued members of their communities.",
        "This list records only those who have died. On social media, so many others tell of being cursed at, harassed, followed, beaten. They were only luckier than those on this list. They survived.",
        "If a case is missing, please contact me at yanbing.chen@wisc.edu. If you are a family member or friend and you see an error, or have any concern, please tell me directly.",
        "— Yanbing Chen 陈彦冰",
        "Whenever I read these stories, I also think back to similar tragedies years ago and remember the sadness and anger I felt then.",
        "As I gather material for this project, I often feel a sense of helplessness.",
        "Sometimes I read [a news story](#/en/p/2022-B03) from years ago. A family is still speaking hopefully about their plans for the future, and I already know how the story ends. Sometimes I [look up an old case](#/en/p/2021-A01) and find that years have gone and the family is still waiting for a trial.",
        "It may take years for a court to reach a verdict, and the price a family pays may extend into the next generation. Who will care for those who were hurt? And who will care for the people who once depended on them? How much do a person's social status and the resources they had shape whether society remembers them or cares about the case?",
        "I have no answers. This list relies on publicly available information and inevitably reflects those same biases. It also cannot show how many people, after experiencing violence or harassment, can no longer walk down the street without fear.",
        "However, here, we hope the concern for someone can last a little longer than a news story.",
        "May they rest in peace. May this society be free of violence.",
        "— Wukai Jiang 江雾开"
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
        "谨以此网站纪念他们的生命，追踪案件推进。",
        "本站的人物生平与案件经过根据新闻报道和 GoFundMe 筹款页面整理。"
      ]; },
      mark: "纪念在暴力中逝去的亚裔", markShort: "亚裔生命", bless: ["愿逝者安息。", "愿这个社会不再有暴力。"],
      hero: "纪念在暴力中逝去的亚裔",
      incomplete: "不完整的亚裔受害者名单", link: "他们的故事",
      all: "全部受害者", language: "语言", incident: "事发日期", coverage: "媒体报道", about: "关于", skip: "跳到正文",
      died: "离世", age: "享年",
      life: "生平与简介", lifeM: "关于他", lifeF: "关于她", what: "如何遇害", updates: "最新进展", media: "新闻报道",
      checked: "最后核实", undated: "—",
      notFound: "找不到这个页面。", goHome: "回到全部受害者",
      stories: function (n) { return n + " 篇报道"; },
      outlets: function (n) { return n + " 家大众媒体"; },
      about_p: [
        "2026 年 11 月 6 日，Shao Ling Huang 在皇后区法拉盛一家按摩店里上班，被人连捅约 77 刀，遇害。",
        "11 月 6 日，墨尔本。送餐员 Feng Jianming 被人刺死。",
        "11 月 20 日，曼哈顿唐人街。62 岁的余金花（Jinhua Yu） 在自己的公寓里遇害。",
        "11 月 25 日，感恩节前夜，布鲁克林。厨师 Jacky Liang 在餐厅连轴转了 11 个小时，下班回家，在地铁站台上被人殴打致死。",
        "亚裔美国人基金会（The Asian American Foundation）对反亚裔仇恨做过细致、系统的研究。[这项研究](https://rootsofracism.taaf.org/)探讨疫情期间反亚裔仇恨事件的增加，以及它与各地经济状况的关系。密歇根大学的 [Virulent Hate Project](https://virulenthate.org/map/) 把 2020 年近1000例美国新闻报道过的、与新冠疫情有关的反亚裔种族主义事件，标在了地图上。Jacky 的遭遇点燃了舆论。悲痛，愤懑，社交媒体上的声音星火燎原。",
        "我也想为他们做点什么。在 NewsBank、GoFundMe 和各种社交媒体上，我尽可能搜集关于他们的信息，试图记录他们在变成案子、变成话题之前，作为一个有各样精彩的社会关系的人的时刻。他们当中，有孩子眼里撑起一片天的父母，有年迈的父母和远在大洋另一边的亲人的依靠，有伴侣的支柱，有朋友信赖的人，有社区里热心的一员。",
        "这份名单只记录了往生的人。社交媒体上，还有太多人讲述自己被辱骂、被骚扰、被尾随、被殴打的经历。他们只是比逝者幸运，活了下来。",
        "如果有案件没有被收录，欢迎联系我：yanbing.chen@wisc.edu。如果你是某位逝者的家属或朋友，发现了错误，或有任何顾虑，也请直接联系我。",
        "—— 陈彦冰 Yanbing Chen",
        "每次读到这些新闻时，我也会想起几年前类似的悲剧，记起当时的悲伤和愤怒。",
        "整理资料的过程中，我时常感到无力。",
        "有时读到几年前的[一篇报道](#/zh/p/2022-B03)，家属还在满怀希望地谈论日后的计划，而我已经知道了结局。有时是[查找旧案后续](#/zh/p/2021-A01)，发现数年过去，家属仍在等待审判。",
        "一起案件或许会在数年后迎来判决，而一个家庭为此付出的代价，可能延续到下一代。谁来照顾受伤的人？谁又来照顾那些原本由他们照顾的人？一个人生前的身份和所拥有的资源，会在多大程度上影响他离去之后，能否被这个社会看见和记住？",
        "我没有答案。这份依赖公开资料的名单，也难免受限于此。这份名单也无法呈现，有多少人因遭受暴力或骚扰，从此无法安心地走在街上。",
        "但在这里，我们希望对一个人的关心，可以比一桩新闻的寿命更长一点。",
        "愿逝者安息。愿这个社会不再有暴力。",
        "—— 江雾开 Wukai Jiang"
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
    const places = new Map();
    const key = p => (p.place || "").toLowerCase().replace(/\s+/g, "");
    D.people.forEach(p => {
      const xy = M.dots[p.id];
      if (!xy || !key(p)) return;
      const city = places.get(key(p)) || { x: 0, y: 0, count: 0 };
      city.x += xy[0]; city.y += xy[1]; city.count++;
      places.set(key(p), city);
    });
    D.people.forEach(function (p) {
      const city = places.get(key(p));
      const xy = M.dots[p.id] || (city && [city.x / city.count, city.y / city.count]);
      if (!xy) { console.warn("Missing map location", p.id, p.place); return; }
      dots += '<li><a class="dot" data-id="' + esc(p.id) + '" data-x="' + xy[0] / M.w + '" data-y="' + xy[1] / M.h + '" href="#/' + lang + "/p/" + p.id + '" data-name="' + esc(p.name) + '" data-meta="' + cardMeta(lang, p) + '" aria-label="' + esc(p.name) + '"></a></li>';
    });
    return '<section class="hero" aria-labelledby="hero-title"><div class="glow g1" aria-hidden="true"></div><div class="glow g2" aria-hidden="true"></div>' +
      '<div class="wrap hero-text"><h1 id="hero-title" class="hero-title">' + esc(t.hero) + '</h1></div>' +
      '<p class="reader" aria-hidden="true"><span class="reader-name"></span><span class="reader-meta"></span></p>' +
      '<div class="map"><div class="map-window"><div class="map-plane"><svg viewBox="0 0 ' + M.w + " " + M.h + '" aria-hidden="true" focusable="false"><path d="' + M.d + '"/></svg><ul class="dots">' + dots + "</ul></div></div></div>" +
      '<div class="hero-side"><div class="intro">' + I.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + '</div><a class="arrow-link" href="#people" data-scroll>' + esc(lang === "en" ? t.link.charAt(0) + t.link.slice(1).toLowerCase() : t.link) + ' <span aria-hidden="true">↓</span></a></div></section>';
  }

  function home(lang) {
    var t = T[lang], years = [], by = {};
    D.people.forEach(function (p) { (by[p.year] = by[p.year] || []).push(p); if (years.indexOf(p.year) < 0) years.push(p.year); });
    var html = hero(lang) + '<div class="wrap people" id="people" tabindex="-1">';
    html += '<h2 class="section-title reveal">' + esc(t.incomplete) + '</h2>';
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

  function caseTimeline(p, lang) {
    const zh = lang === "zh", labels = window.CaseLabels;
    const label = (group, code) => code && typeof code === "object"
      ? code[lang] || "" : labels[group][code]?.[zh ? 0 : 1] || "";
    const date = iso => esc(fmtDate(iso, lang, "long"));
    const updates = p.updates;
    const isCase = stage => (typeof stage === "string" ? labels.stage[stage]?.[2] : stage?.kind) === "case";
    const current = updates.reduce((latest, u) => {
      if (!u.date || !isCase(u.stage) || !label("stage", u.stage).trim()) return latest;
      return !latest || u.date > latest.date ? u : latest;
    }, null);
    const manual = p.caseSummary?.[lang]?.trim();
    function details(u) {
      const court = [u.court, label("level", u.level)].filter(Boolean).join(" · ");
      let text = court ? '<span class="case-detail">' + esc(court) + '</span>' : "";
      if (u.scheduled) {
        const past = u.scheduled < new Date().toLocaleDateString("sv-SE");
        const prefix = past ? (zh ? "原定出庭或听证日期（待核实）" : "Previously scheduled date (unconfirmed)") :
          (zh ? "下次出庭或听证（暂定）" : "Next court date (scheduled)");
        text += '<span class="case-detail">' + prefix + ' · ' + date(u.scheduled) + '</span>';
      }
      return text;
    }
    let summary = "";
    if (manual) {
      summary = '<div class="case-summary"><span class="case-asof">' +
        (zh ? "案件摘要" : "Case summary") + '</span><strong>' + esc(manual) + '</strong></div>';
    } else if (current) {
      summary = '<div class="case-summary"><span class="case-asof">' +
        (zh ? "据 " + date(current.date) + " 的记录" : "Case update · " + date(current.date)) +
        '</span><strong>' + esc(label("stage", current.stage)) + '</strong>' + details(current) + '</div>';
    }
    const rows = updates.map(u => {
      const stage = label("stage", u.stage);
      const cls = u === current ? "current" : !isCase(u.stage) ? "context" : "";
      return '<li class="' + cls + '"><div class="case-date"><time datetime="' + esc(u.date) + '">' +
        date(u.date) + '</time>' + (stage ? '<span>' + esc(stage) + '</span>' : "") +
        '</div><div><p>' + esc(u[lang]) + '</p>' + (u === current && !manual ? "" : details(u)) +
        '<span class="src">' + ext(u.src.url, u.src.label) + '</span></div></li>';
    });
    if (rows.length && p.incident && !updates.some(u => u.stage === "incident" && u.date === p.incident)) {
      const start = '<li class="incident"><div class="case-date"><time datetime="' + esc(p.incident) +
        '">' + date(p.incident) + '</time><span>' + (zh ? "事发" : "Incident") +
        '</span></div><div>' + esc(p.place) + '</div></li>';
      if (updates[0].date < updates[updates.length - 1].date) rows.unshift(start);
      else rows.push(start);
    }
    return summary + '<ol class="updates case-line">' + rows.join("") + '</ol>';
  }

  function helpPanel(p, lang) {
    const t = (zh, en) => lang === "zh" ? zh : en;
    const titles = {
      fundraiser: t("支持家属", "Support the Family"),
      memorial: t("纪念基金", "Memorial Fund"),
      event: t("纪念活动", "Memorial Event"),
      appeal: t("家属呼吁", "Family Appeal"),
      tips: t("提供线索", "Share Information"),
      other: t("其他支持方式", "Other Ways to Help")
    };
    const links = (p.support || []).filter(item => item.active === true && /^https:\/\//i.test(item.url));
    const resources = links.map(item => '<div class="help-resource"><h3>' + esc(titles[item.type]) +
      '</h3>' + ext(item.url, item[lang]) + '<small>' + t("上次核对 · ", "Last checked · ") +
      esc(fmtDate(item.checked, lang, "long")) + '</small></div>').join("");
    const note = links.some(item => item.type === "fundraiser" || item.type === "memorial")
      ? '<p>' + t("本站不经手捐款。捐款前请自行核实收款人和用途。", "We do not handle donations. Please verify the recipient and use of funds before donating.") + '</p>' : "";
    return '<aside class="profile-help"><details' + (matchMedia("(min-width: 62rem)").matches ? " open" : "") +
      '><summary>' + t("我们能做什么", "How You Can Help") + '</summary>' + resources + note +
      '<div class="help-actions"><button type="button" data-memory>' + t("分享一段回忆", "Share a Memory") + '</button>' +
      '<button type="button" data-info>' + t("补充或更正资料", "Add or Correct Information") + '</button>' +
      '<button type="button" data-copy>' + t("复制人物页链接", "Copy Profile Link") + '</button>' +
      '<small role="status"></small></div></details></aside>';
  }

  function initHelp(lang) {
    const box = main.querySelector(".profile-help");
    if (!box) return;
    const zh = lang === "zh";
    const status = box.querySelector('[role="status"]');
    box.querySelector("[data-copy]").onclick = async () => {
      const link = location.href;
      if (location.protocol === "file:" || /\/preview\//.test(location.pathname) || ["localhost","127.0.0.1"].includes(location.hostname)) {
        status.textContent = zh ? "本地预览链接仅此设备可用，请从正式网站分享。" : "This preview is local. Share from the public site.";
        return;
      }
      try {
        await navigator.clipboard.writeText(link);
        status.textContent = zh ? "链接已复制" : "Link copied";
      } catch {
        window.prompt(zh ? "请复制以下链接" : "Copy this link", link);
      }
    };
  }

  function person(lang, id) {
    var t = T[lang], p = D.people.filter(function (x) { return x.id === id; })[0];
    if (!p) return { title: "In Memory", html: '<h1>' + esc(t.notFound) + '</h1><p><a href="#/' + lang + '/">' + esc(t.goHome) + '</a></p>', h1: true };
    var ageTxt = lang === "zh" ? "享年" + NBSP + (p.age_zh || p.age) + NBSP + "岁" : T[lang].age + NBSP + p.age;
    var meta = '<p class="meta">' + esc(joinMeta(lang, [ageTxt, fmtDate(p.incident, lang, "long")])) + '</p><p class="meta">' + esc(p.place) + "</p>";
    var html = '<a class="back" href="#/' + lang + '/"><span aria-hidden="true">← </span>' + esc(t.all) + '</a>' +
      '<div class="person-head' + ((p.photos || []).length ? " has-gallery" : "") + '">' + gallery(lang, p) + '<div class="ph-text"><h1>' + esc(p.name) + '</h1>' + meta + '</div></div>';

    html += '<div class="profile-body"><section class="section" aria-labelledby="s-life"><h2 id="s-life">' + esc(p.sex === 'F' ? t.lifeF : p.sex === 'M' ? t.lifeM : t.life) + '</h2><p>' + esc(p.life[lang]) + '</p></section>';
    html += helpPanel(p, lang) + '<div class="profile-rest"><section class="section" aria-labelledby="s-what"><h2 id="s-what">' + esc(t.what) + '</h2>' + window.ReadingChoice.what(p, lang, esc) + '</section>';

    html += '<section class="section" aria-labelledby="s-upd"><h2 id="s-upd">' + esc(t.updates) + '</h2>' +
      '<p class="section-note">' + esc(t.checked) + " " + esc(fmtDate(p.last_checked, lang, "long")) + '</p>' +
      caseTimeline(p, lang) + '</section>';

    var tl = p.tally, filt = p.media.some(function (m) { return m.type; });
    function mediaItem(m) {
      return '<li' + (filt ? ' data-type="' + esc(m.type || "") + '" data-hl="' + (m.hl ? 1 : 0) + '" data-us="' + (m.us ? 1 : 0) + '" data-lang="' + esc(m.lang || "en") + '" data-date="' + esc(m.date || "") + '"' : "") + '><time' + (m.date ? ' datetime="' + esc(m.date) + '"' : "") + '>' + esc(fmtDate(m.date, lang, "short")) + '</time><div><span class="outlet">' + esc(m.outlet) + '</span>' + window.ReadingChoice.headline(m, lang, ext) + (m.neutral ? '<span class="neutral-note">' + esc(t.neutral) + '</span>' : "") + '</div></li>';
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
    return { title: p.name + " — Asian Lives Lost to Violence", html: html + "</div></div>", h1: true };
  }

  var OUTLET_INFO = {"NBC Los Angeles": {"n": "NBC Los Angeles (KNBC)", "l": "Los Angeles, CA"}, "ABC7 NY": {"n": "ABC7 New York (WABC-TV)", "l": "New York, NY"}, "CBS New York": {"n": "CBS New York (WCBS-TV)", "l": "New York, NY"}, "Fox LA": {"n": "FOX 11 Los Angeles (KTTV)", "l": "Los Angeles, CA"}, "FOX 5 New York": {"n": "FOX 5 New York (WNYW)", "l": "New York, NY"}, "KTVU": {"n": "KTVU FOX 2", "l": "Oakland, CA"}, "ABC7 Los Angeles": {"n": "ABC7 Los Angeles (KABC-TV)", "l": "Los Angeles, CA"}, "ABC7": {"n": "ABC7 Los Angeles (KABC-TV)", "l": "Los Angeles, CA"}, "ABC7 San Francisco": {"n": "ABC7 San Francisco (KGO-TV)", "l": "San Francisco, CA"}, "CBS Los Angeles": {"n": "CBS Los Angeles (KCBS-TV)", "l": "Los Angeles, CA"}, "NBC New York": {"n": "NBC New York (WNBC)", "l": "New York, NY"}, "Atlanta News First": {"n": "Atlanta News First (WANF)", "l": "Atlanta, GA"}, "ABC7 Chicago": {"n": "ABC7 Chicago (WLS-TV)", "l": "Chicago, IL"}, "CBS News Bay Area": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "CBS Bay Area": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "CBS San Francisco": {"n": "CBS News Bay Area (KPIX-TV)", "l": "San Francisco, CA"}, "FOX 5 Atlanta": {"n": "FOX 5 Atlanta (WAGA-TV)", "l": "Atlanta, GA"}, "ABC11": {"n": "ABC11 (WTVD)", "l": "Raleigh-Durham, NC"}, "ABC30": {"n": "ABC30 (KFSN-TV)", "l": "Fresno, CA"}, "ABC4": {"n": "ABC4 (KTVX)", "l": "Salt Lake City, UT"}, "CBS Chicago": {"n": "CBS Chicago (WBBM-TV)", "l": "Chicago, IL"}, "CBS Sacramento": {"n": "CBS Sacramento (KOVR)", "l": "Sacramento, CA"}, "FOX 13 Salt Lake City": {"n": "FOX 13 Salt Lake City (KSTU)", "l": "Salt Lake City, UT"}, "KSAT": {"n": "KSAT 12", "l": "San Antonio, TX"}, "WAVY": {"n": "WAVY-TV (NBC 10)", "l": "Portsmouth, VA"}, "WAVY (WNCN)": {"n": "WAVY-TV (NBC 10), story from WNCN", "l": "Portsmouth, VA"}, "WGNO": {"n": "WGNO (ABC 26)", "l": "New Orleans, LA"}, "WTKR": {"n": "WTKR (News 3)", "l": "Norfolk, VA"}, "6abc": {"n": "6abc (WPVI-TV)", "l": "Philadelphia, PA"}, "ABC10": {"n": "ABC10 (KXTV)", "l": "Sacramento, CA"}, "FOX 26 Houston": {"n": "FOX 26 Houston (KRIV)", "l": "Houston, TX"}, "FOX 5 DC": {"n": "FOX 5 DC (WTTG)", "l": "Washington, DC"}, "FOX26 Fresno": {"n": "FOX26 Fresno (KMPH-TV)", "l": "Fresno, CA"}, "FOX40": {"n": "FOX40 (KTXL)", "l": "Sacramento, CA"}, "Fox 32 Chicago": {"n": "FOX 32 Chicago (WFLD)", "l": "Chicago, IL"}, "KCRA": {"n": "KCRA 3", "l": "Sacramento, CA"}, "KRON4": {"n": "KRON4", "l": "San Francisco, CA"}, "KTLA": {"n": "KTLA 5", "l": "Los Angeles, CA"}, "NBC Bay Area": {"n": "NBC Bay Area (KNTV)", "l": "San Jose, CA"}, "NBC Chicago": {"n": "NBC 5 Chicago (WMAQ-TV)", "l": "Chicago, IL"}, "NY1": {"n": "NY1 (Spectrum News)", "l": "New York, NY"}, "PIX11": {"n": "PIX11 (WPIX)", "l": "New York, NY"}, "TMJ4": {"n": "TMJ4 (WTMJ-TV)", "l": "Milwaukee, WI"}, "WRDW": {"n": "WRDW (News 12)", "l": "Augusta, GA"}, "amNY": {"n": "amNewYork (amNY)", "l": "New York, NY"}, "Atlanta Journal-Constitution": {"n": "Atlanta Journal-Constitution", "l": "Atlanta, GA"}, "New York Post": {"n": "New York Post", "l": "New York, NY"}, "QNS": {"n": "QNS.com", "l": "Queens, NY"}, "Stocktonia": {"n": "Stocktonia", "l": "Stockton, CA"}, "New York Daily News": {"n": "New York Daily News", "l": "New York, NY"}, "WABE": {"n": "WABE (public radio)", "l": "Atlanta, GA"}, "1010 WINS (Audacy)": {"n": "1010 WINS radio (Audacy)", "l": "New York, NY"}, "Astoria Post": {"n": "Astoria Post", "l": "Astoria, NY"}, "Berkeley Scanner": {"n": "Berkeley Scanner", "l": "Berkeley, CA"}, "City News Service (KFI)": {"n": "City News Service, via KFI AM 640", "l": "Los Angeles, CA"}, "Dallas Morning News": {"n": "The Dallas Morning News", "l": "Dallas, TX"}, "Deseret News": {"n": "Deseret News", "l": "Salt Lake City, UT"}, "Easy Reader": {"n": "Easy Reader", "l": "Hermosa Beach, CA"}, "Elk Grove Citizen": {"n": "Elk Grove Citizen", "l": "Elk Grove, CA"}, "GV Wire": {"n": "GV Wire", "l": "Fresno, CA"}, "Honolulu Star-Advertiser": {"n": "Honolulu Star-Advertiser", "l": "Honolulu, HI"}, "KERA News": {"n": "KERA News (public radio)", "l": "Dallas, TX"}, "KERA News (via HPPR)": {"n": "KERA News, via High Plains Public Radio", "l": "Dallas, TX"}, "Axios Dallas": {"n": "Axios Dallas", "l": "Dallas, TX"}, "KNX News": {"n": "KNX News (radio)", "l": "Los Angeles, CA"}, "KSL": {"n": "KSL News", "l": "Salt Lake City, UT"}, "KSL NewsRadio": {"n": "KSL NewsRadio", "l": "Salt Lake City, UT"}, "KUOW": {"n": "KUOW (public radio)", "l": "Seattle, WA"}, "LA Magazine": {"n": "Los Angeles Magazine", "l": "Los Angeles, CA"}, "Los Angeles Times (via AOL)": {"n": "Los Angeles Times (via AOL)", "l": "Los Angeles, CA"}, "MB News": {"n": "MB News", "l": "Manhattan Beach, CA"}, "MyNewsLA": {"n": "MyNewsLA.com", "l": "Los Angeles, CA"}, "Our Town Downtown": {"n": "Our Town Downtown", "l": "New York, NY"}, "Patch": {"n": "Patch (East Harlem)", "l": "New York, NY"}, "SFist": {"n": "SFist", "l": "San Francisco, CA"}, "San Francisco Chronicle": {"n": "San Francisco Chronicle", "l": "San Francisco, CA"}, "Salt Lake Tribune": {"n": "The Salt Lake Tribune", "l": "Salt Lake City, UT"}, "South Florida Sun-Sentinel": {"n": "South Florida Sun-Sentinel", "l": "Fort Lauderdale, FL"}, "The Fayetteville Observer (via Yahoo)": {"n": "The Fayetteville Observer (via Yahoo)", "l": "Fayetteville, NC"}, "WWL (Audacy)": {"n": "WWL radio (Audacy)", "l": "New Orleans, LA"}, "WXRT (Audacy)": {"n": "WXRT 93.1 FM (Audacy)", "l": "Chicago, IL"}, "Westside Spirit": {"n": "Westside Spirit", "l": "New York, NY"}};
  var OUTLET_FULL = {"AP": "Associated Press (AP)", "SCMP": "South China Morning Post (SCMP)", "NPR": "NPR (National Public Radio)", "AP via PBS NewsHour": "Associated Press, via PBS NewsHour", "Associated Press (via FOX19)": "Associated Press, via FOX19 Cincinnati", "Associated Press (via KTAR)": "Associated Press, via KTAR Phoenix"};
  function outletName(name) { var o = OUTLET_INFO[name]; return o ? o.n : (OUTLET_FULL[name] || name); }
  function outletLoc(name) { var o = OUTLET_INFO[name]; return o ? o.l : ""; }
  function outletLabel(name) { var l = outletLoc(name); return outletName(name) + (l ? ", " + l : ""); }

  function coverage(lang, view) {
    return window.Coverage({
      D, lang, view, esc, fmtDate, ext, outletName, outletLoc, outletLabel, neutral: T[lang].neutral
    });
  }

  function about(lang) {
    var t = T[lang];
    return { title: t.about + " — Asian Lives Lost to Violence", html: '<div class="prose"><h1>' + esc(t.about) + '</h1>' + t.about_p.map(function (s) { var signature = s === "— Yanbing Chen 陈彦冰" || s === "—— 陈彦冰 Yanbing Chen"; return '<p' + (signature ? ' class="about-signature"' : '') + '>' + esc(s).replace(/\[([^\]]+)\]\((#\/(?:zh|en)\/p\/[\w-]+)\)/g, '<a href="$2">$1</a>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1<span aria-hidden="true"> ↗</span></a>').replace(/([A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[a-z]{2,})/, '<a href="mailto:$1">$1</a>') + "</p>"; }).join("") + "</div>", h1: true };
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
  var stopMemorial = null;
  var stopCoverage = null;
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
    if (stopMemorial) { stopMemorial(); stopMemorial = null; }
    var currentView = main.querySelector(".cov-views [aria-current]");
    var switchingCoverage = seg[0] === "coverage" && currentView && currentView.hash.startsWith("#/" + lang + "/") && currentView.hash !== location.hash;
    if (stopCoverage) { stopCoverage(); stopCoverage = null; }
    if (stopMapLayout) { stopMapLayout(); stopMapLayout = null; }
    main.innerHTML = page.html;
    main.className = page.home ? "" : "wrap pad";
    document.body.classList.toggle("is-home", !!page.home);
    if (page.home && window.OnThisMonth) {
      stopMemorial = window.OnThisMonth(document.getElementById("people"), D.people, lang, fmtDate);
    }
    syncScrolled();
    observeReveals();
    initCoverageFilter(lang);
    if (page.mount) stopCoverage = page.mount(main.querySelector(".coverage"));
    initGalleries(lang);
    initHelp(lang);
    document.title = page.title;
    if (window.gtag) gtag("event", "page_view", { page_title: page.title, page_location: location.href, page_path: "/" + rest, page_language: lang });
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
      if (switchingCoverage) {
        main.querySelector(".cov-views").scrollIntoView();
        main.querySelector(".cov-views [aria-current]").focus({ preventScroll: true });
      } else {
        window.scrollTo(0, restore ? homeY : 0);
        var target = restore ? main : (main.querySelector("h1") || main);
        target.setAttribute("tabindex", "-1"); target.focus({ preventScroll: true });
      }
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

  var introPlayed = false, stopMapLayout = null;
  function layoutCandles(map, list, onZoom) {
    const frame = map.querySelector(".map-window"), plane = map.querySelector(".map-plane");
    const zh = document.documentElement.lang.startsWith("zh");
    const tools = document.createElement("div");
    tools.className = "map-tools";
    tools.setAttribute("role", "group");
    tools.setAttribute("aria-label", zh ? "地图缩放" : "Map zoom");
    function control(text, label, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.title = label;
      button.setAttribute("aria-label", label);
      button.textContent = text;
      button.onclick = action;
      tools.appendChild(button);
      return button;
    }
    const levels = [1, 1.5, 2, 3, 4, 6];
    const maxScale = levels[levels.length - 1];
    let scale = 1, left = 0, top = 0;
    const nextScale = () => levels.find(n => n > scale) || maxScale;
    const minus = control("−", zh ? "缩小地图" : "Zoom out", () => zoom(levels.filter(n => n < scale).pop() || 1));
    const plus = control("+", zh ? "放大地图" : "Zoom in", () => zoom(nextScale()));
    const reset = control(zh ? "复位" : "Reset", zh ? "恢复全图" : "Reset map", () => zoom(1));
    const hint = zh ? "按住 Ctrl 或 ⌘ 并滚动鼠标滚轮缩放" : "Hold Ctrl or ⌘ and scroll to zoom";
    for (const button of [minus, plus]) button.title += " · " + hint;
    map.appendChild(tools);
    function pan(x, y) {
      const limit = scale - 1;
      left = Math.max(0, Math.min(limit, x));
      top = Math.max(0, Math.min(limit, y));
      plane.style.left = -left * 100 + "%";
      plane.style.top = -top * 100 + "%";
    }
    function zoom(next, x = .5, y = .5) {
      next = Math.max(1, Math.min(maxScale, next));
      if (next === scale) return;
      const ratio = next / scale;
      scale = next;
      plane.style.width = plane.style.height = scale * 100 + "%";
      frame.classList.toggle("zoomed", scale > 1);
      minus.disabled = reset.disabled = scale === 1;
      plus.disabled = scale === maxScale;
      pan((left + x) * ratio - x, (top + y) * ratio - y);
      layout();
      onZoom(scale > 1);
    }
    minus.disabled = reset.disabled = true;
    frame.ondblclick = e => {
      if (e.target.closest(".dot")) return;
      const r = frame.getBoundingClientRect();
      zoom(nextScale(), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    frame.addEventListener("wheel", e => {
      if (!(e.ctrlKey || e.metaKey) || !e.deltaY || !e.cancelable) return;
      const r = frame.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1;
      const delta = Math.max(-160, Math.min(160, e.deltaY * unit));
      zoom(scale * Math.exp(-delta * .003), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }, { passive: false });

    // Anchor the same map location under the moving midpoint of both fingers.
    let pinch = null;
    function fingers(touches) {
      const [a, b] = touches, r = frame.getBoundingClientRect();
      return {
        x: ((a.clientX + b.clientX) / 2 - r.left) / r.width,
        y: ((a.clientY + b.clientY) / 2 - r.top) / r.height,
        distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
      };
    }
    frame.addEventListener("touchstart", e => {
      pinch = null;
      if (e.touches.length !== 2 || !Array.from(e.touches).every(t => frame.contains(t.target))) return;
      if (e.cancelable) e.preventDefault();
      frame.onpointermove = null;
      const p = fingers(e.touches);
      pinch = { x: (left + p.x) / scale, y: (top + p.y) / scale, factor: scale / p.distance };
    }, { passive: false });
    frame.addEventListener("touchmove", e => {
      if (!pinch || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      const p = fingers(e.touches);
      zoom(pinch.factor * p.distance, p.x, p.y);
      pan(pinch.x * scale - p.x, pinch.y * scale - p.y);
    }, { passive: false });
    frame.ontouchend = frame.ontouchcancel = () => { pinch = null; };
    frame.onpointerdown = e => {
      if (scale === 1 || !e.isPrimary || e.button !== 0 || e.target.closest(".dot")) return;
      const x = left, y = top, r = frame.getBoundingClientRect();
      frame.setPointerCapture(e.pointerId);
      frame.onpointermove = move => {
        if (move.pointerId === e.pointerId)
          pan(x + (e.clientX - move.clientX) / r.width, y + (e.clientY - move.clientY) / r.height);
      };
      frame.onlostpointercapture = () => { frame.onpointermove = null; };
    };
    frame.onfocusin = e => {
      if (scale === 1 || !e.target.matches(".dot:focus-visible")) return;
      const x = e.target.offsetLeft / frame.clientWidth, y = e.target.offsetTop / frame.clientHeight;
      if (x < left || x > left + .95 || y < top || y > top + .95) pan(x - .5, y - .5);
    };
    // Keep existing anchors first, independent of the order of the memorial cards.
    const order = new Map(Object.keys(window.ASIAN_MAP.dots).map((id, i) => [id, i]));
    const priority = dot => order.has(dot.dataset.id) ? order.get(dot.dataset.id) : order.size;
    const dots = list.slice().sort((a, b) => priority(a) - priority(b) || a.dataset.id.localeCompare(b.dataset.id));
    function layout() {
      const { width, height } = plane.getBoundingClientRect();
      if (!width || !height) return;
      const diameter = parseFloat(getComputedStyle(dots[0]).width);
      const gap = diameter * Math.min(1.5, .86 + Math.log2(scale) * .32);
      const pad = diameter * 0.8;
      const placed = [];
      function free(x, y) {
        return x >= pad && x <= width - pad && y >= pad && y <= height - pad &&
          placed.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 >= gap * gap);
      }
      dots.forEach(dot => {
        const x = dot.dataset.x * width, y = dot.dataset.y * height;
        let point = { x, y };
        // Search outward in screen pixels so the spacing follows the responsive dot size.
        if (!free(x, y)) {
          search: for (let ring = 1; ring * gap / 4 <= Math.hypot(width, height); ring++) {
            const radius = ring * gap / 4;
            const steps = Math.max(24, ring * 4);
            for (let i = 0; i < steps; i++) {
              const angle = 2 * Math.PI * i / steps;
              const px = x + radius * Math.cos(angle), py = y + radius * Math.sin(angle);
              if (free(px, py)) { point = { x: px, y: py }; break search; }
            }
          }
        }
        placed.push(point);
        dot.style.left = point.x / width * 100 + "%";
        dot.style.top = point.y / height * 100 + "%";
      });
    }
    layout();
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(layout);
      observer.observe(frame);
      observer.observe(dots[0]);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", layout);
    return () => window.removeEventListener("resize", layout);
  }
  function initHero() {
    var dotsEl = main.querySelector(".dots"); if (!dotsEl) return;
    var list = [].slice.call(dotsEl.querySelectorAll(".dot"));
    if (!list.length) return;
    stopMapLayout = layoutCandles(dotsEl.closest(".map"), list, zoomed => {
      paused = zoomed;
      show(null);
    });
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
