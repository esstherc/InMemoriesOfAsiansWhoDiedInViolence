(function () {
  "use strict";

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function monthlyList(people, now) {
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const today = now.getFullYear() + "-" + month + "-" + String(now.getDate()).padStart(2, "0");
    const entries = [];
    for (const person of people) {
      if (!validDate(person.died) || person.died > today) continue;
      const dates = [person.died, person.incident].filter(value =>
        validDate(value) && value <= today && value.slice(5, 7) === month);
      if (dates.length) entries.push({ person, day: Math.min(...dates.map(value => Number(value.slice(8)))) });
    }
    return entries.sort((a, b) => a.day - b.day || a.person.died.localeCompare(b.person.died));
  }

  window.OnThisMonth = function (root, people, lang, fmtDate, now = new Date()) {
    const entries = monthlyList(people, now);
    if (!entries.length) return null;
    const zh = lang === "zh";
    const t = (cn, en) => zh ? cn : en;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bar = document.createElement("aside");
    bar.className = "month-banner";
    bar.setAttribute("aria-labelledby", "month-title");
    bar.innerHTML = '<h2 id="month-title"></h2><a class="month-person"><span class="month-name"></span>' +
      '<span class="month-dates"></span></a><div class="month-controls"><span></span>' +
      '<button type="button">‹</button><button type="button"></button><button type="button">›</button></div>';
    bar.querySelector("h2").textContent = t("本月缅怀", "On This Month");
    const link = bar.querySelector("a");
    const name = link.querySelector(".month-name");
    const dates = link.querySelector(".month-dates");
    const controls = bar.querySelector(".month-controls");
    const [prev, pause, next] = controls.querySelectorAll("button");
    prev.setAttribute("aria-label", t("上一位", "Previous person"));
    next.setAttribute("aria-label", t("下一位", "Next person"));
    const single = entries.length === 1;
    controls.hidden = single;
    root.prepend(bar);
    let index = 0, timer = null, paused = motion.matches, hovering = false, visible = false;

    function show(step) {
      index = (index + step + entries.length) % entries.length;
      const p = entries[index].person;
      link.href = "#/" + lang + "/p/" + encodeURIComponent(p.id);
      name.textContent = p.name;
      const incident = validDate(p.incident) ? t("事发 ", "Incident ") + fmtDate(p.incident, lang, "short") : "";
      const died = t("离世 ", "Died ") + fmtDate(p.died, lang, "short");
      dates.replaceChildren();
      for (const text of [incident, died].filter(Boolean)) {
        const span = document.createElement("span");
        span.textContent = text;
        dates.appendChild(span);
      }
      controls.firstElementChild.textContent = (index + 1) + " / " + entries.length;
      if (step && !motion.matches && link.animate) {
        link.animate([{ opacity: 0, transform: "translateY(" + (step * 10) + "px)" },
          { opacity: 1, transform: "translateY(0)" }], { duration: 380, easing: "ease-out" });
      }
    }

    function schedule() {
      clearInterval(timer);
      pause.textContent = paused ? t("播放", "Play") : t("暂停", "Pause");
      if (single || !visible || paused || hovering || document.hidden || link.matches(":focus")) return;
      timer = setInterval(() => show(1), 7000);
    }
    function sync() {
      const bounds = root.getBoundingClientRect();
      const top = document.querySelector(".site-header").getBoundingClientRect().bottom;
      const active = window.scrollY > 0 && bounds.top <= top + 20 && bounds.bottom > top + bar.offsetHeight;
      if (active === visible) return;
      visible = active;
      bar.classList.toggle("is-visible", active);
      schedule();
    }
    function reduce() {
      paused = motion.matches;
      schedule();
    }
    prev.onclick = () => { show(-1); schedule(); };
    next.onclick = () => { show(1); schedule(); };
    pause.onclick = () => { paused = !paused; schedule(); };
    link.onmouseenter = () => { hovering = true; schedule(); };
    link.onmouseleave = () => { hovering = false; schedule(); };
    link.onfocus = link.onblur = schedule;
    show(0);
    schedule();
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", reduce);
    return () => {
      clearInterval(timer);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", reduce);
    };
  };
})();
