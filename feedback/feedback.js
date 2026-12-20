(function () {
  "use strict";
  const recipient = "yanbing.chen@wisc.edu";
  const formId = "xkjbbjlz";
  const main = document.getElementById("main");

  function renderFeedback() {
    if (!main || main.querySelector(".feedback")) return;
    const zh = document.documentElement.lang.startsWith("zh");
    const t = (cn, en) => zh ? cn : en;
    const person = main.querySelector(".person-head h1");
    const context = person ? person.textContent.trim() : "";
    const online = !document.body.hasAttribute("data-preview") && /^[a-zA-Z0-9]+$/.test(formId);
    const kinds = [
      t("补充资料", "Add information"),
      t("更正信息", "Request a correction"),
      t("提供未收录的案件", "Suggest a missing case"),
      t("隐私或移除请求", "Privacy or removal request"),
      t("网站建议", "Website suggestion")
    ];
    const memory = t("分享一段回忆", "Share a Memory");
    if (person) kinds.push(memory);
    const block = document.createElement("aside");
    block.className = "feedback" + (main.classList.contains("wrap") ? "" : " wrap");
    block.innerHTML = `
      <details>
        <summary>${t("补充资料或提出建议", "Share information or feedback")}</summary>
        <p>${t("如果您发现遗漏或错误，欢迎告诉我们。我们会先核实，再决定是否更新网站。", "Please let us know about missing information or corrections. We review submissions before making any changes.")}</p>
        <p class="fb-note">${t("请勿提供私人住址、证件号码、非公开医疗资料或敏感影像。", "Please omit private addresses, ID numbers, confidential medical information and sensitive images.")}</p>
        <form method="post">
          <label>${t("反馈类型", "Feedback type")}<select name="category"></select></label>
          <label>${t("相关人物或案件（选填）", "Person or case (optional)")}<input name="reference" maxlength="140" autocomplete="off"></label>
          <label>${t("反馈内容（必填）", "Message (required)")}<textarea name="message" rows="5" required maxlength="3000"></textarea></label>
          <label>${t("公开来源链接（选填）", "Public source link (optional)")}<input type="url" name="source" placeholder="https://" maxlength="1000" pattern="https?://.+" autocomplete="off"></label>
          <label>${t("回复邮箱（选填）", "Reply email (optional)")}<input type="email" name="email" maxlength="254" autocomplete="email"></label>
          <p class="fb-note">${online
            ? t("提交后，Formspree 将接收并处理表单，供编辑审核。", "Formspree will process this form for editorial review.")
            : t("预览模式，内容不会发送。如需联系编辑，请写信至 ", "Preview only. Nothing will be sent. Contact the editor at ") + recipient}</p>
          <div class="fb-actions">
            <button type="submit">${online ? t("提交审核", "Submit for review") : t("预览提交内容", "Preview submission")}</button>
            <button type="button" class="fb-copy">${t("复制内容", "Copy message")}</button>
          </div>
          <p class="fb-status" role="status"></p>
          <textarea class="fb-manual" hidden readonly rows="5" aria-label="${t("待复制的内容", "Message to copy")}"></textarea>
        </form>
      </details>`;
    const form = block.querySelector("form");
    const fields = form.elements;
    const status = block.querySelector(".fb-status");
    const manual = block.querySelector(".fb-manual");
    kinds.forEach(kind => fields.category.add(new Option(kind, kind)));
    fields.reference.value = context;
    const help = main.querySelector(".profile-help");
    if (help) {
      const note = document.createElement("p");
      note.className = "fb-note";
      note.textContent = t("请注明哪些回忆可以公开，以及是否希望匿名。未经许可，我们不会公开您的回忆。", "Please tell us what we may publish and whether you prefer anonymity. We will not publish your memory without permission.");
      fields.category.closest("label").after(note);
      fields.category.onchange = () => { note.hidden = fields.category.value !== memory; };
      fields.category.onchange();
      form.addEventListener("reset", () => { note.hidden = true; });
      const open = kind => {
        block.querySelector("details").open = true;
        if (!fields.message.value.trim()) fields.category.value = kind;
        fields.category.onchange();
        fields.message.focus({preventScroll:true});
        block.scrollIntoView({block:"start"});
      };
      help.querySelector("[data-memory]").onclick = () => open(memory);
      help.querySelector("[data-info]").onclick = () => open(kinds[0]);
    }
    const submit = form.querySelector('[type="submit"]');

    function body() {
      return [fields.category.value, fields.reference.value.trim(), fields.message.value.trim(),
        fields.source.value.trim(), fields.email.value.trim()].filter(Boolean).join("\r\n\r\n");
    }
    function validate() {
      fields.message.setCustomValidity(fields.message.value.trim() ? "" : t("请填写反馈内容。", "Please enter a message."));
      return form.reportValidity();
    }
    form.addEventListener("input", () => {
      fields.message.setCustomValidity("");
      manual.hidden = true;
      manual.value = status.textContent = "";
    });
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (submit.disabled || !validate()) return;
      if (!online) {
        manual.value = body();
        manual.hidden = false;
        status.textContent = t("以下为预览，未发送。", "Preview only. Nothing has been sent.");
        return;
      }
      const data = new FormData(form);
      const controls = Array.from(fields);
      controls.forEach(item => { item.disabled = true; });
      status.textContent = t("正在提交…", "Submitting…");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch("https://formspree.io/f/" + formId, {
          method: "POST", body: data, headers: { Accept: "application/json" },
          signal: controller.signal, referrerPolicy: "no-referrer"
        });
        if (!response.ok || response.redirected) throw new Error();
        const result = await response.json();
        if (result.ok === false || result.errors?.length) throw new Error();
        form.reset();
        fields.reference.value = context;
        manual.hidden = true;
        manual.value = "";
        status.textContent = t("感谢您提供信息。反馈已提交，待人工审核。", "Thank you. Your feedback has been submitted for review.");
      } catch {
        status.textContent = t("未能确认提交，已保留填写内容。请稍后重试或联系 ", "Submission could not be confirmed. Your text is still here. Try again later or contact ") + recipient;
      } finally {
        clearTimeout(timer);
        controls.forEach(item => { item.disabled = false; });
      }
    });
    block.querySelector(".fb-copy").addEventListener("click", async () => {
      if (!validate()) return;
      const text = body();
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = t("已复制，尚未发送。", "Copied. Nothing has been sent.");
      } catch {
        manual.value = text;
        manual.hidden = false;
        manual.focus();
        manual.select();
        status.textContent = t("请手动复制下方文字。", "Please copy the selected text below.");
      }
    });
    const path = location.hash.replace(/^#\/(en|zh)\/?/, "");
    if (!path || /^(coverage|about)(\/|$)/.test(path)) {
      const methods = document.createElement("details");
      const heading = document.createElement("summary");
      heading.textContent = t("资料收集方法", "How we gather information");
      methods.appendChild(heading);
      const paragraphs = zh ? [
        "本网站记录自 2021 年以来，在美国因暴力而离世的亚裔人士。我们收录的案件有着不同的背景和动机，是否涉及种族仇恨并非收录条件。",
        "受限于我们能够使用的语言和接触到的资料，目前收录的人物主要来自东亚和东南亚社群。这些记录只能呈现美国亚裔群体中的一小部分；我们欢迎其他社群提供建议和线索。",
        "我们尽可能交叉核实不同来源的信息，参考新闻、社交媒体、政府及司法机关公开资料、筹款页面等，整理逝者的生平和案件进展。",
        "我们意识到这些记录中仍有许多缺失，也无法反映美国所有因暴力而离世的亚裔人数及其分布。随着新的资料出现，我们会持续补充和更正。"
      ] : [
        "This site remembers Asian people who have lost their lives to violence in the United States since 2021. The circumstances and motives behind these cases vary. We include cases regardless of whether they involve racial hatred.",
        "The languages we can work in and the sources we can access mean that the people documented here currently come mainly from East and Southeast Asian communities. These records represent only a small part of Asian communities in the United States, and we welcome suggestions and leads from other communities.",
        "We draw on news reports, social media, public records from government agencies and courts, fundraising pages and other sources to tell each person’s story and follow developments in their case. We cross-check sources whenever possible.",
        "We know there are many gaps. These records cannot tell us how many Asian people have died from violence in the United States or how those deaths are distributed. We will continue to add to and correct these records as new information becomes available."
      ];
      paragraphs.forEach(text => {
        const p = document.createElement("p");
        p.textContent = text;
        methods.appendChild(p);
      });
      block.prepend(methods);
    }
    main.appendChild(block);
  }
  window.addEventListener("hashchange", renderFeedback);
  renderFeedback();
})();
