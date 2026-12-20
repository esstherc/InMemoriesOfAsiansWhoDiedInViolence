window.ReadingChoice = (function () {
  "use strict";
  const passages = {
    "2026-011": {
      en: ["The driver got out, opened the trunk and shot Aikebaer, who was inside. Deputies then shot and killed the driver."],
      zh: ["驾驶车辆的男子下车后打开后备箱，向里面的 Aikebaer 开枪。县警员随后击毙了这名男子。"]
    },
    "P-2026-01": {
      en: ["On the afternoon of Friday, November 20, 2026, officers called to her apartment on Catherine Street in Manhattan’s Chinatown found her unconscious with trauma to her face and neck.","The criminal complaint describes apparent strangulation with a cord, and her 66-year-old roommate was also hurt."],
      zh: ["2026 年 11 月 20 日（星期五）下午，警方接报赶到曼哈顿唐人街 Catherine Street 她的公寓，发现她已失去意识，脸部和颈部有创伤。","刑事控告书描述她疑似被绳索勒颈致死，与她同住的 66 岁室友也受了伤。"]
    },
    "2026-017": {
      en: ["Prosecutors said he sexually abused her, robbed her and stabbed her about 77 times in the head and body."],
      zh: ["检方称，他对她实施了性侵、抢劫，并刺了她约 77 刀，伤及头部和身体。"]
    },
    "2022-B01": {
      en: ["On Saturday morning, January 15, 2022, at the Times Square-42nd Street subway station, Go was pushed in front of an oncoming train and fatally struck."],
      zh: ["2022 年 1 月 15 日（星期六）上午，在时报广场-42 街地铁站，Go 被人推到进站的列车前，当场被撞身亡。"]
    },
    "2022-B03": {
      en: ["On the morning of November 26, 2021, the day after Thanksgiving, Ma was sweeping a sidewalk in Queens when a man struck her on the head with a rock."],
      zh: ["2021 年 11 月 26 日，感恩节次日早晨，Ma 女士在皇后区扫人行道时，被一名男子用石头击中头部。"]
    },
    "2021-B02": {
      en: ["He was taken to Harlem Hospital with facial fractures and bleeding in the brain, and he did not regain consciousness."],
      zh: ["他被送往 Harlem 医院，面部骨折、脑内出血，此后一直没有恢复意识。"]
    },
    "2021-B01": {
      en: ["He hit his head on the concrete, was declared brain dead the next day and died on March 11."],
      zh: ["他的头撞在水泥地上，次日被宣告脑死亡，3 月 11 日去世。"]
    }
  };

  const headlines = new Set([
    "https://nypost.com/2026/12/03/us-news/stomach-churning-video-shows-moment-12-year-old-nyc-boy-stomps-chef-leaving-him-clinging-to-life/",
    "https://nydailynews.com/2026/11/22/homeless-man-sexually-abused-woman-62-strangled-her-with-cord-in-chinatown-murder/",
    "https://nydailynews.com/2026/11/06/woman-stabbed-death-queens-building/",
    "https://nypost.com/2026/11/06/us-news/woman-fatally-stabbed-and-found-naked-inside-nyc-massage-parlor-sources/",
    "https://ajc.com/news/crime/security-guard-stabbed-90-year-old-over-50-times-at-buckhead-complex-warrant-says/XJCL27324VHMPESGQPHVSVHZ5Y",
    "https://abc7ny.com/post/lower-east-side-fatal-shooting-57-year-old-woman-shot-face-during-robbery-attempt/15285165/",
    "https://www.fox5ny.com/news/nyc-shooting-crime-woman-killed-lower-east-side-apartment",
    "https://abc7.com/post/ups-driver-killed-irvine-expedito-cuesta-de-leon/14853878/",
    "https://www.ksl.com/article/50861020/california-man-brutally-killed-utah-masseuse-stabbing-her-56-times-charges-say",
    "https://foxla.com/news/family-searching-for-answers-after-son-shot-in-head-on-new-years-day-in-manhattan-beach",
    "https://www.fox4news.com/news/asian-grandmother-struck-in-head-with-rock-dies-3-months-later",
    "https://nextshark.com/guiying-ma-passes-away",
    "https://abc7ny.com/post/guiying-ma-queens-elmhurst-hospital-woman-attacked/11608333/",
    "https://www.nbcnewyork.com/news/local/crime-and-courts/hate-crime-murder-charges-in-brutal-death-of-asian-man-head-stomped-in-nyc/3546523/",
    "https://www.nbcnews.com/news/rcna65653"
  ]);

  function fold(lang, headline, safeHTML) {
    const zh = lang === "zh";
    const label = headline
      ? (zh ? "标题含敏感细节" : "Headline contains sensitive details")
      : (zh ? "本段含暴力细节" : "This passage describes violence in detail");
    return '<details class="reading-choice"><summary><span>' + label +
      '</span><span class="rc-show">' + (zh ? "展开" : "Show") +
      '</span><span class="rc-hide">' + (zh ? "收起" : "Hide") +
      '</span></summary>' + safeHTML + '</details>';
  }

  function what(p, lang, esc) {
    const text = p.what[lang];
    const rule = passages[p.id];
    const para = s => s.trim() ? "<p>" + esc(s) + "</p>" : "";
    if (!rule) return para(text);
    let html = "", start = 0;
    for (const part of rule[lang]) {
      const pos = text.indexOf(part, start);
      if (!part || pos < 0 || text.indexOf(part) !== text.lastIndexOf(part)) {
        console.warn("Review reading-choice.js", p.id, lang);
        return fold(lang, false, para(text));
      }
      html += para(text.slice(start, pos)) + fold(lang, false, para(part));
      start = pos + part.length;
    }
    return html + para(text.slice(start));
  }

  function headline(m, lang, ext) {
    const link = ext(m.url, m.title);
    return headlines.has(m.url) ? fold(lang, true, link) : link;
  }
  return { what, headline };
})();
