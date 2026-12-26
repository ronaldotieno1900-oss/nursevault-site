/**
 * NurseVault Vault Tutor
 * Lecturer-style nursing tutor: short overview, then expandable subtopics.
 * Needs the AI worker's "tutor" mode (https://ai.nursevault.co.ke).
 */
(function () {
  "use strict";

  const AI_URL = "https://ai.nursevault.co.ke";
  const STORAGE_KEY = "nv-ai-tutor-v2";
  const MAX_HISTORY = 40;

  const NCK_URL = typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL && !NCK_BANK_API_URL.includes("REPLACE")
    ? NCK_BANK_API_URL.replace(/\/$/, "") : "https://nck.nursevault.co.ke";

  // Same login handling as the exam explanations
  function authPost(url, payload) {
    const opts = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) };
    return typeof nvAuthFetch === "function"
      ? nvAuthFetch(url, opts)
      : fetch(url, Object.assign({ credentials: "include" }, opts));
  }

  // ---------- API call ----------
  async function callVaultAI(userText, history, extra) {
    const res = await authPost(AI_URL, {
      mode: "tutor",
      userQuestion: String(userText || "").slice(0, 2000),
      task: extra.task || "ask",
      topic: String(extra.topic || "").slice(0, 500),
      cadre: cadre(),
      history: (history || [])
        .filter((m) => !m.error)
        .slice(-6)
        .map((m) => ({ role: m.role, content: String(m.content || "").slice(0, m.role === "user" ? 2000 : 4000) })),
    });
    const data = await res.json().catch(() => ({}));
    const text = String(data.answer || "").trim();
    if (res.ok && (text || (data.quiz && data.quiz.length))) return data;
    const err = new Error("tutor request failed");
    err.code = data.code || "";
    // Only show the worker's own student-facing messages, never technical errors
    if (err.code || res.status === 429 || res.status === 502 || res.status === 503) err.friendly = String(data.error || "").replace(/Vault AI/g, "Vault Tutor");
    throw err;
  }

  // ---------- Cadre ----------
  function cadre() {
    try { return localStorage.getItem("nv-ai-cadre") === "BScN" ? "BScN" : "KRCHN"; } catch (e) { return "KRCHN"; }
  }

  // ---------- State ----------
  let messages = [];
  let sending = false;

  let loadedKey = "";

  // One chat history per account, so a shared phone does not show someone else's chat
  function storeKey() {
    return typeof nvUserKey === "function" ? nvUserKey(STORAGE_KEY) : STORAGE_KEY;
  }

  function loadState() {
    loadedKey = storeKey();
    messages = [];
    try {
      localStorage.removeItem("nv-ai-tutor-v1");
      const parsed = JSON.parse(localStorage.getItem(loadedKey) || "{}");
      if (Array.isArray(parsed.messages)) messages = parsed.messages.slice(-MAX_HISTORY);
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(loadedKey || storeKey(), JSON.stringify({ messages: messages.slice(-MAX_HISTORY) }));
    } catch (e) {}
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // A diagram block: each line is a step, "a | b" puts boxes side by side
  function formatDiagram(title, rows) {
    const steps = rows.map((row) =>
      '<div class="ait-flow-row">' +
      row.split("|").map((c) => c.trim()).filter(Boolean).map((c) => '<div class="ait-node">' + esc(c) + "</div>").join("") +
      "</div>"
    ).join('<div class="ait-arrow" aria-hidden="true">&#8595;</div>');
    return '<figure class="ait-flow">' + (title ? "<figcaption>" + esc(title) + "</figcaption>" : "") + steps + "</figure>";
  }

  function formatReply(text) {
    let html = "";
    let list = "";
    let flow = null;
    const endFlow = () => { if (flow && flow.rows.length) html += formatDiagram(flow.title, flow.rows); flow = null; };
    const closeList = () => { if (list) { html += "</" + list + ">"; list = ""; } };
    String(text || "").split(/\n+/).forEach((line) => {
      const t = line.trim();
      if (!t) return;
      const start = /^\[flow\]\s*(.*)$/i.exec(t);
      if (start) { endFlow(); closeList(); flow = { title: start[1], rows: [] }; return; }
      if (/^\[\/flow\]/i.test(t)) { endFlow(); return; }
      if (flow) { flow.rows.push(t.replace(/^([•\-\*]|\d+[\.)]|↓|->|→)\s*/, "")); return; }
      const bullet = /^[•\-\*]\s+/.test(t);
      const num = /^(\d+)[\.)]\s+/.exec(t);
      if (bullet || num) {
        const tag = bullet ? "ul" : "ol";
        if (list !== tag) {
          closeList();
          html += num ? '<ol start="' + Number(num[1]) + '">' : "<ul>";
          list = tag;
        }
        html += "<li>" + esc(t.replace(/^([•\-\*]|\d+[\.)])\s+/, "")) + "</li>";
      } else {
        closeList();
        html += "<p>" + esc(t) + "</p>";
      }
    });
    closeList();
    endFlow();
    return html || "<p>" + esc(text) + "</p>";
  }

  // ---------- Diagram library (diagrams/list.json) ----------
  let library = [];

  function loadLibrary() {
    fetch("diagrams/list.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        library = Array.isArray(list) ? list : [];
        if (document.body.dataset.page === "ai-tutor" && !sending) renderMessages();
      })
      .catch(() => {});
  }

  // Pictures whose keywords appear, as whole words, in the student's question (2 at most)
  function picturesFor(question) {
    const words = (t) => " " + String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
    const q = words(question);
    return library
      .filter((d) => d && /^[\w .()-]+\.(png|jpe?g|svg|webp)$/i.test(d.file) &&
        (d.keywords || []).some((k) => words(k).trim() && q.indexOf(words(k)) !== -1))
      .slice(0, 2)
      .map((d) => {
        const src = "diagrams/" + encodeURIComponent(d.file);
        return '<figure class="ait-pic"><a href="' + src + '" target="_blank" rel="noopener">' +
          '<img src="' + src + '" alt="' + esc(d.title) + '"></a><figcaption>' + esc(d.title) +
          (d.credit ? "<small>" + esc(d.credit) + "</small>" : "") + "</figcaption></figure>";
      })
      .join("");
  }

  // Splits "intro ## Title body ## Title body" into an overview and expandable subtopics
  function formatLecture(m, index) {
    const parts = String(m.content || "").split(/^\s*#{2,4}\s+/m);
    const intro = parts.shift().trim();
    if (!parts.length) return formatReply(intro);
    const open = m.open || [];
    const sections = parts.map((part, i) => {
      const lines = part.split("\n");
      const title = lines.shift().trim();
      return '<details class="ait-sec" data-msg="' + index + '" data-sec="' + i + '"' + (open.indexOf(i) !== -1 ? " open" : "") + ">" +
        "<summary>" + esc(title) + "</summary>" +
        '<div class="ait-sec-body">' + formatReply(lines.join("\n").trim()) + "</div></details>";
    }).join("");
    return (intro ? formatReply(intro) : "") +
      '<div class="ait-secs"><button type="button" class="ait-toggle-all">' +
      (open.length === parts.length ? "Close all" : "Open all") + "</button>" + sections + "</div>";
  }

  // ---------- Related NurseVault resources (only ones that are published) ----------
  const RELATED = [
    ["dc-cv", /heart|cardiac|hypertens|blood pressure|angina|arrhythm|shock/],
    ["dc-resp", /asthma|copd|pneumonia|respirat|airway|oxygen/],
    ["dc-gi", /diarrh|vomit|ulcer|liver|bowel|gastr|constipat/],
    ["dc-endo", /diabet|insulin|thyroid|ketoacidosis|glucose|hormone/],
    ["dc-cns", /seizure|epilep|eclampsia|psych|depress|schizo|stroke|meningitis/],
    ["dc-pain", /pain|analges|inflamm|arthrit|fever/],
    ["dc-infect", /infect|antibiotic|tuberculosis|\btb\b|malaria|hiv|sepsis/],
    ["dc-blood", /anaemi|anemi|haemorrh|hemorrh|clot|heparin|warfarin|platelet|thrombo/],
    ["dc-gu", /kidney|renal|urin|fluid|dehydrat|electrolyte/],
    ["dc-em", /emergenc|anaphyla|arrest|antidote|overdose|poison/],
    [201, /asthma|copd|pneumonia|respirat|airway|oxygen/],
    [202, /vital signs|assessment|hand hygiene|fundamental|wound/],
    ["medsurg-notes", /heart|kidney|diabet|pneumonia|surg|stroke|liver/],
    ["patho-notes", /pathophysiolog/],
    ["maternity-notes", /labour|labor|pregnan|eclampsia|partograph|newborn|neonat|postpartum|antenatal|pph/],
    [501, /injection|wound|vital signs|history taking|hand hygiene|osce/],
  ];

  function relatedFor(topic) {
    const links = [];
    const t = String(topic || "").toLowerCase();
    if (typeof catalog !== "undefined") {
      const items = [];
      catalog.forEach((p) => (p.isParent ? p.subItems : [p]).forEach((x) => items.push({ item: x, cat: p.category })));
      RELATED.forEach(([id, re]) => {
        const hit = items.find((x) => x.item.id === id && x.item.ready);
        if (hit && re.test(t) && links.length < 3) links.push([hit.item.name, "#/" + hit.cat]);
      });
    }
    links.push(["NCK practice questions", "#/nck-prep"]);
    return '<div class="ait-related"><span>Study next:</span>' +
      links.map(([name, href]) => '<a href="' + href + '">' + esc(name) + "</a>").join("") + "</div>";
  }

  // ---------- Quiz ----------
  function formatQuiz(m, index) {
    const picks = m.picks || {};
    const done = Object.keys(picks).length;
    const score = m.quiz.filter((q, i) => picks[i] === q.answer).length;
    const body = m.quiz.map((q, i) => {
      const picked = picks[i];
      const answered = picked !== undefined;
      return '<div class="ait-q"><p><strong>' + (m.start + i) + ".</strong> " + esc(q.stem) + ' <span class="ait-tag">' + esc(m.cadre) + "</span></p>" +
        q.options.map((o, k) => {
          const cls = !answered ? "" : k === q.answer ? " right" : k === picked ? " wrong" : "";
          const mark = cls === " right" ? " &#10003;" : cls === " wrong" ? " &#10007;" : "";
          return '<button type="button" class="ait-opt' + cls + '" data-q="' + i + '" data-o="' + k + '"' + (answered ? " disabled" : "") + ">" +
            "ABCD"[k] + ". " + esc(o) + mark + "</button>";
        }).join("") +
        (answered ? '<p class="ait-why">' + esc(q.reason) + "</p>" : "") + "</div>";
    }).join("");
    return "<p><strong>Quiz: " + esc(m.topic) + "</strong></p>" + body +
      (done === m.quiz.length ? '<p class="ait-score">You scored ' + score + " of " + m.quiz.length + ".</p>" : "");
  }

  // Question numbers carry on from one quiz to the next
  function takeNumbers(count) {
    const key = loadedKey + "-qn";
    let start = 1;
    try {
      start = Number(localStorage.getItem(key)) || 1;
      localStorage.setItem(key, String(start + count));
    } catch (e) {}
    return start;
  }

  // ---------- Buttons under an answer ----------
  function extrasFor(m, index) {
    const lecture = !m.quiz && /^\s*##/m.test(m.content);
    const btn = (act, label) => '<button type="button" class="ait-chip" data-act="' + act + '">' + label + "</button>";
    let html = "";
    if (m.sources && m.sources.length) html += '<p class="ait-source">Uses NurseVault notes: ' + esc(m.sources.join(", ")) + "</p>";
    if (lecture) html += relatedFor((m.topic || "") + " " + m.content.split(/^\s*##/m)[0]);
    html += '<div class="ait-actions" data-msg="' + index + '">' +
      (lecture ? btn("quiz", "Quiz me on this") + btn("simpler", "Explain simpler") + btn("case", "Case scenario") : "") +
      btn("save", "Save / print") +
      (m.reported ? '<span class="ait-sent">Report sent</span>' : btn("report", "Report an error")) + "</div>";
    if (m.reporting && !m.reported) {
      html += '<div class="ait-report" data-msg="' + index + '"><textarea rows="3" maxlength="180" placeholder="What is wrong?"></textarea>' +
        '<button type="button" class="ait-chip" data-act="send-report">Send report</button><span class="ait-report-status"></span></div>';
    }
    return html;
  }

  // Goes to the same list as flagged exam questions in your Admin page
  async function sendReport(m, box) {
    const note = box.querySelector("textarea").value.trim();
    const status = box.querySelector(".ait-report-status");
    if (!note) { status.textContent = "Say what is wrong first."; return; }
    status.textContent = "Sending…";
    const answer = m.quiz
      ? m.quiz.map((q, i) => (m.start + i) + ". " + q.stem + " [" + q.options[q.answer] + "]").join(" ")
      : m.content;
    try {
      const res = await authPost(NCK_URL + "/report-question", {
        questionText: ("[Vault Tutor] WRONG: " + note + " | ASKED: " + (m.topic || "") + " | ANSWER: " + answer).slice(0, 800),
        questionId: "vault-tutor",
        subject: "Vault Tutor",
        cadre: cadre(),
        reason: note,
      });
      if (!res.ok) {
        status.textContent = res.status === 401 ? "Please log in to send a report." : "Could not send. Please try again later.";
        return;
      }
      m.reported = true;
      saveState();
      renderMessages();
    } catch (e) {
      status.textContent = "Could not send. Check your connection.";
    }
  }

  function printAnswer(m, index) {
    const old = document.getElementById("aitPrint");
    if (old) old.remove();
    const sheet = document.createElement("div");
    sheet.id = "aitPrint";
    const bubble = document.querySelectorAll("#aitMessages > .ait-row")[index].querySelector(".ait-bubble").cloneNode(true);
    bubble.querySelectorAll(".ait-actions,.ait-report,.ait-related,.ait-toggle-all").forEach((el) => el.remove());
    bubble.querySelectorAll("details").forEach((d) => { d.open = true; });
    sheet.innerHTML = "<h1>NurseVault Vault Tutor</h1><h2>" + esc(m.topic || "") + "</h2>" + bubble.innerHTML +
      "<p><small>Educational use only. Confirm doses and protocols with your facility guidelines.</small></p>";
    document.body.appendChild(sheet);
    document.body.classList.add("ait-printing");
    const done = () => { document.body.classList.remove("ait-printing"); sheet.remove(); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  }

  // ---------- UI ----------
  function ensurePage() {
    let page = document.getElementById("ai-tutor-page");
    if (page) return page;

    page = document.createElement("section");
    page.id = "ai-tutor-page";
    page.className = "ai-tutor-page";
    page.innerHTML =
      '<div class="ait-shell">' +
      '  <div class="ait-top">' +
      '    <div class="ait-top-left">' +
      '      <div class="ait-badge" aria-hidden="true">' +
      '        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 13l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13z"/></svg>' +
      "      </div>" +
      '      <div><div class="ait-title">Vault Tutor</div><div class="ait-sub">Ask any nursing topic</div></div>' +
      "    </div>" +
      '    <div class="ait-top-actions">' +
      '  <label class="ait-cadre"><span>I am studying</span> <select id="aitCadre"><option value="KRCHN">KRCHN</option><option value="BScN">BScN</option></select></label>' +
      '      <button type="button" class="ait-ghost" id="aitNewChat">New chat</button>' +
      '      <button type="button" class="ait-ghost" id="aitClear">Clear</button>' +
      "    </div>" +
      "  </div>" +
      '  <div class="ait-messages" id="aitMessages" role="log" aria-live="polite"></div>' +
      '  <div class="ait-suggestions" id="aitSuggestions"></div>' +
      '  <div class="ait-composer">' +
      '    <div class="ait-input-wrap">' +
      '      <textarea id="aitInput" rows="1" placeholder="Ask about any nursing topic…"></textarea>' +
      '      <button type="button" class="ait-send" id="aitSend" aria-label="Send">' +
      '        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>' +
      "      </button>" +
      "    </div>" +
      '    <p class="ait-hint">Educational use only. Confirm doses and protocols with your facility guidelines.</p>' +
      "  </div>" +
      "</div>";

    // Must live inside .shell-main so existing page show/hide CSS works
    const shell = document.querySelector(".shell-main");
    const tools = document.getElementById("tools-page");
    const nck = document.getElementById("nck-page");
    const anchor = tools || nck;
    if (shell) {
      if (anchor && anchor.parentNode === shell) {
        shell.insertBefore(page, anchor.nextSibling);
      } else {
        shell.appendChild(page);
      }
    } else if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(page, anchor.nextSibling);
    } else {
      document.body.appendChild(page);
    }
    return page;
  }

  function injectStyles() {
    if (document.getElementById("nv-ai-tutor-css")) return;
    const style = document.createElement("style");
    style.id = "nv-ai-tutor-css";
    style.textContent = `
      /* Fit NurseVault page system: body.sub-page hides all shell-main sections unless matched */
      .shell-main > section.ai-tutor-page{display:none}
      body[data-page="ai-tutor"] .shell-main > section.ai-tutor-page{display:block!important}
      body[data-page="ai-tutor"] .ai-tutor-page{padding:0 0 40px;min-height:60vh}
      body[data-page="ai-tutor"] .catalog,
      body[data-page="ai-tutor"] .fx,
      body[data-page="ai-tutor"] #welcome-back{display:none!important}

      .ait-shell{
        max-width:820px;margin:0 auto;padding:18px 18px 0;
        display:flex;flex-direction:column;min-height:calc(100vh - 120px);
      }
      .ait-top{
        display:flex;align-items:center;justify-content:space-between;gap:12px;
        padding:8px 2px 14px;border-bottom:1px solid var(--line);
      }
      .ait-top-left{display:flex;align-items:center;gap:12px}
      .ait-badge{
        width:36px;height:36px;border-radius:12px;
        background:#B43C72;
        color:#fff;display:flex;align-items:center;justify-content:center;
        border:1px solid var(--line);
      }
      .ait-title{font-family:Lora,serif;font-weight:700;font-size:1.15rem;color:var(--ink);line-height:1.2}
      .ait-sub{font-size:.78rem;color:var(--ink-50);margin-top:2px}
      .ait-top-actions{display:flex;gap:8px}
      .ait-ghost{
        border:1px solid var(--line);background:var(--surface);color:var(--ink-70);
        border-radius:999px;padding:7px 12px;font-size:.78rem;font-weight:600;
      }
      .ait-ghost:hover{border-color:var(--green);color:var(--green-dark);background:var(--paper-alt)}

      .ait-messages{
        flex:1;overflow-y:auto;padding:18px 2px 12px;
        display:flex;flex-direction:column;gap:14px;
      }
      .ait-row{display:flex;gap:10px;align-items:flex-start;max-width:100%}
      .ait-row.user{justify-content:flex-end}
      .ait-avatar{
        width:30px;height:30px;border-radius:999px;flex:none;
        display:flex;align-items:center;justify-content:center;
        font-size:.7rem;font-weight:700;
      }
      .ait-avatar.bot{background:#B43C72;color:#fff}
      .cat-item[data-ait-link].active .cat-icon{background:#B43C72;color:#fff}
      .ait-avatar.me{background:var(--paper-alt);color:var(--green-dark);border:1px solid var(--line)}
      .ait-bubble{
        max-width:min(92%,560px);padding:12px 14px;border-radius:16px;
        font-size:.92rem;line-height:1.55;box-shadow:var(--nv-shadow-sm);
      }
      .ait-bubble.bot{
        background:var(--surface);border:1px solid var(--line);color:var(--ink);
        border-bottom-left-radius:6px;
      }
      .ait-bubble.user{
        background:var(--btn-fill);color:var(--btn-fill-ink);
        border-bottom-right-radius:6px;
      }
      .ait-bubble.bot p{margin:0 0 .55rem}
      .ait-bubble.bot p:last-child{margin-bottom:0}
      .ait-bubble.bot ul{margin:.35rem 0 .55rem;padding-left:1.15rem}
      .ait-bubble.bot li{margin:.2rem 0}
      .ait-typing{
        display:inline-flex;gap:5px;align-items:center;height:18px;
      }
      .ait-typing i{
        width:6px;height:6px;border-radius:50%;background:var(--green);
        opacity:.55;animation:aitBounce 1s infinite ease-in-out;
      }
      .ait-typing i:nth-child(2){animation-delay:.15s}
      .ait-typing i:nth-child(3){animation-delay:.3s}
      @keyframes aitBounce{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-4px);opacity:1}}

      .ait-suggestions{display:flex;flex-wrap:wrap;gap:8px;padding:4px 2px 10px}
      .ait-chip{
        border:1px solid var(--line);background:var(--surface);color:var(--green-dark);
        border-radius:999px;padding:7px 12px;font-size:.78rem;font-weight:600;
        transition:border-color .15s,background .15s,transform .15s;
      }
      .ait-chip:hover{border-color:var(--green);background:var(--paper-alt);transform:translateY(-1px)}

      .ait-composer{padding:8px 0 12px;position:sticky;bottom:0;background:linear-gradient(to top,var(--paper) 70%,transparent)}
      .ait-input-wrap{
        display:flex;align-items:flex-end;gap:10px;
        border:1.5px solid var(--line);background:var(--surface);
        border-radius:18px;padding:10px 10px 10px 14px;
        box-shadow:var(--nv-shadow-sm);
      }
      .ait-input-wrap:focus-within{border-color:var(--green);box-shadow:0 0 0 3px color-mix(in srgb,var(--green) 18%,transparent)}
      #aitInput{
        flex:1;border:0;outline:none;resize:none;background:transparent;
        font:inherit;color:var(--ink);min-height:24px;max-height:120px;line-height:1.45;
      }
      .ait-send{
        width:40px;height:40px;border:0;border-radius:14px;
        background:var(--btn-fill);color:var(--btn-fill-ink);
        display:flex;align-items:center;justify-content:center;flex:none;
      }
      .ait-send:hover{background:var(--btn-fill-hover)}
      .ait-send:disabled{opacity:.45}
      .ait-hint{margin:8px 2px 0;text-align:center;font-size:.72rem;color:var(--ink-50)}

      .ait-row.user{scroll-margin-top:calc(var(--nv-header-h,80px) + 56px)}
      .ait-secs{margin-top:10px;display:flex;flex-direction:column;gap:6px;min-width:min(70vw,480px)}
      .ait-toggle-all{align-self:flex-end;border:0;background:none;color:var(--green-dark);font-size:.75rem;font-weight:600;padding:2px 0;text-decoration:underline}
      .ait-sec{border:1px solid var(--line);border-radius:12px;background:var(--surface)}
      .ait-sec summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 12px;font-weight:600;color:var(--green-dark)}
      .ait-sec summary::-webkit-details-marker{display:none}
      .ait-sec summary::after{content:"+";font-size:1.15rem;line-height:1}
      .ait-sec[open] summary::after{content:"\\2212"}
      .ait-sec-body{padding:2px 12px 11px;border-top:1px solid var(--line)}
      .ait-sec-body p:first-child{margin-top:8px}
      .ait-flow{margin:10px 0;display:flex;flex-direction:column;align-items:stretch;gap:2px}
      .ait-flow figcaption{font-size:.75rem;font-weight:700;color:var(--ink-70);text-align:center;margin-bottom:6px}
      .ait-flow-row{display:flex;gap:6px;justify-content:center}
      .ait-node{flex:1;min-width:0;overflow-wrap:break-word;text-align:center;padding:8px 9px;border-radius:10px;font-size:.82rem;line-height:1.35;border:1.5px solid #B43C72;background:color-mix(in srgb,#B43C72 9%,var(--surface));color:var(--ink)}
      .ait-arrow{text-align:center;color:#B43C72;font-weight:700;line-height:1.1}
      .ait-pic{margin:0 0 10px}
      .ait-pic img{display:block;width:100%;max-width:520px;height:auto;border:1px solid var(--line);border-radius:10px;background:#fff}
      .ait-pic figcaption{font-size:.75rem;color:var(--ink-70);margin-top:5px}
      .ait-pic small{display:block;color:var(--ink-50)}
      .ait-cadre{display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:8px 2px 0;font-size:.78rem;color:var(--ink-70)}
      .ait-cadre select{border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:5px 10px;font:inherit;font-weight:600}
      .ait-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);align-items:center}
      .ait-actions .ait-chip{padding:6px 10px}
      .ait-sent,.ait-report-status{font-size:.75rem;color:var(--ink-50)}
      .ait-report{margin-top:8px;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
      .ait-report textarea{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px}
      .ait-source{margin-top:8px;font-size:.75rem;color:var(--ink-50)}
      .ait-related{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px;font-size:.8rem}
      .ait-related span{color:var(--ink-50)}
      .ait-related a{color:var(--green-dark);font-weight:600;text-decoration:underline}
      .ait-q{margin:12px 0}
      .ait-tag{font-size:.68rem;font-weight:700;border:1px solid var(--line);border-radius:999px;padding:1px 7px;color:var(--ink-50);white-space:nowrap}
      .ait-opt{display:block;width:100%;text-align:left;margin:5px 0;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:.86rem}
      .ait-opt.right{border-color:#1d7a46;background:color-mix(in srgb,#1d7a46 14%,var(--surface))}
      .ait-opt.wrong{border-color:#c0392b;background:color-mix(in srgb,#c0392b 12%,var(--surface))}
      .ait-why{font-size:.84rem;color:var(--ink-70)}
      .ait-score{font-weight:700}
      #aitPrint{display:none}
      @media print{
        body.ait-printing > *:not(#aitPrint){display:none!important}
        body.ait-printing{background:#fff!important;padding:0!important}
        body.ait-printing::before,body.ait-printing::after{display:none!important}
        body.ait-printing #aitPrint{display:block!important;color:#000;font-size:11pt;line-height:1.45}
        #aitPrint h1{font-size:14pt} #aitPrint h2{font-size:13pt}
        #aitPrint summary{font-weight:700;list-style:none;margin-top:10px}
        #aitPrint img{max-width:100%}
        #aitPrint .ait-node{border:1px solid #555;padding:4px;margin:2px;text-align:center;flex:1}
        #aitPrint .ait-flow-row{display:flex} #aitPrint .ait-arrow{text-align:center}
      }
      .ait-bubble.bot ol{margin:.35rem 0 .55rem;padding-left:1.3rem}
      .ait-bubble .ait-login,.ait-bubble .ait-retry{margin-top:8px}

      /* ---- visual polish ---- */
      body[data-page="ai-tutor"]::after{display:none}
      body[data-page="ai-tutor"] .shell-main{background:linear-gradient(color-mix(in srgb,var(--paper) 78%,transparent),color-mix(in srgb,var(--paper) 78%,transparent)),url(nursing-bg-soft.jpg) center/cover no-repeat fixed;min-height:100vh}
      .ait-shell{max-width:920px;padding-top:22px}
      .ait-top{background:var(--surface);border:1px solid var(--line);border-top:4px solid #B43C72;border-radius:18px;padding:14px 18px;box-shadow:var(--nv-shadow-sm);flex-wrap:wrap}
      .ait-badge{width:46px;height:46px;border-radius:14px;border:0;background:linear-gradient(140deg,#c94d85,#8f2a58)}
      .ait-badge svg{width:22px;height:22px}
      .ait-title{font-size:1.3rem}
      .ait-sub{font-size:.82rem}
      .ait-top-actions{align-items:center;flex-wrap:wrap}
      .ait-cadre{padding:0;margin-right:6px}
      .ait-ghost{padding:8px 14px}
      .ait-messages{padding:22px 0 14px;gap:18px;overflow:visible}
      .ait-avatar.me{display:none}
      .ait-avatar.bot{width:34px;height:34px;background:linear-gradient(140deg,#c94d85,#8f2a58)}
      .ait-bubble{font-size:.95rem;line-height:1.65}
      .ait-bubble.user{max-width:min(85%,620px);padding:11px 17px}
      .ait-bubble.bot{flex:1;min-width:0;max-width:100%;padding:18px 20px;border-radius:18px;border-top-left-radius:6px}
      .ait-secs{min-width:0;gap:8px;counter-reset:aitsec}
      .ait-sec{counter-increment:aitsec;overflow:hidden;transition:border-color .15s,box-shadow .15s}
      .ait-sec:hover{border-color:#B43C72}
      .ait-sec summary{justify-content:flex-start;padding:12px 14px;color:var(--ink)}
      .ait-sec summary::before{content:counter(aitsec);flex:none;width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:.78rem;background:color-mix(in srgb,#B43C72 13%,var(--surface));color:var(--ink)}
      .ait-sec summary::after{margin-left:auto;color:#B43C72;font-weight:600}
      .ait-sec[open]{border-color:color-mix(in srgb,#B43C72 55%,var(--line));box-shadow:var(--nv-shadow-sm)}
      .ait-sec[open] summary{background:color-mix(in srgb,#B43C72 7%,var(--surface))}
      .ait-sec[open] summary::before{background:#B43C72;color:#fff}
      .ait-sec-body{padding:4px 16px 14px}
      .ait-actions{gap:8px;margin-top:14px;padding-top:14px}
      .ait-actions .ait-chip{padding:8px 13px}
      .ait-actions [data-act="quiz"]{background:var(--btn-fill);border-color:var(--btn-fill);color:var(--btn-fill-ink)}
      .ait-actions [data-act="save"],.ait-actions [data-act="report"]{border-color:transparent;background:transparent;color:var(--ink-70);font-weight:500}
      .ait-actions [data-act="save"]:hover,.ait-actions [data-act="report"]:hover{text-decoration:underline}
      .ait-input-wrap{border-radius:999px;padding:8px 8px 8px 22px;align-items:center;box-shadow:0 8px 28px rgba(16,48,38,.11)}
      .ait-input-wrap .ait-send,.ait-input-wrap button{border-radius:999px}
      .ait-composer{z-index:5;background:none}
      .ait-shell:not(.ait-empty) .ait-suggestions{display:none}

      /* empty chat: greeting, question box, then starter cards */
      .ait-shell.ait-empty{min-height:0}
      .ait-empty .ait-messages{flex:none;padding:34px 0 18px}
      .ait-hero{text-align:center;max-width:520px;margin:0 auto}
      .ait-hero-icon{width:64px;height:64px;margin:0 auto 14px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,#B43C72 12%,var(--surface));color:#B43C72}
      .ait-hero h2{font-family:Lora,serif;font-size:1.55rem;line-height:1.3;margin:0 0 8px;color:var(--ink)}
      .ait-hero p{margin:0;color:var(--ink-70);font-size:.92rem;line-height:1.6}
      .ait-empty .ait-composer{position:static;background:none;padding:0}
      .ait-empty .ait-suggestions{order:5;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:22px 0 0}
      .ait-empty .ait-suggestions .ait-chip{text-align:left;border-radius:14px;padding:13px 15px;font-size:.86rem;line-height:1.4;color:var(--ink);box-shadow:var(--nv-shadow-sm)}
      .ait-empty .ait-suggestions .ait-chip:hover{border-color:#B43C72;transform:translateY(-2px)}
      .ait-suggestions small{display:block;font-size:.66rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#B43C72;margin-bottom:5px}

      @media(max-width:760px){
        .ait-composer{bottom:72px;background:var(--paper)}
        .ait-shell{min-height:calc(100vh - 100px);padding:12px 12px 0}
        .ait-title{font-size:1.1rem}
        .ait-top{padding:12px;gap:10px}
        .ait-badge{width:40px;height:40px}
        .ait-top-actions{width:100%}
        .ait-cadre{margin-right:auto}
        .ait-cadre span{display:none}
        .ait-row:not(.user) .ait-avatar{display:none}
        .ait-bubble.bot{padding:14px}
        .ait-empty .ait-messages{padding:24px 0 16px}
        .ait-hero h2{font-size:1.25rem}
        .ait-empty .ait-composer{position:static;background:none}
        .ait-empty .ait-suggestions{grid-template-columns:1fr 1fr;gap:8px;padding-bottom:90px}
      }
    `;
    document.head.appendChild(style);
  }

  function renderMessages() {
    const box = document.getElementById("aitMessages");
    if (!box) return;
    box.parentNode.classList.toggle("ait-empty", !messages.length);
    if (!messages.length) {
      box.innerHTML =
        '<div class="ait-hero">' +
        '<div class="ait-hero-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 13l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13z"/></svg></div>' +
        "<h2>What would you like to understand?</h2>" +
        "<p>Ask any nursing question. You get a short answer, then subtopics you can tap to open.</p>" +
        "</div>";
      return;
    }
    box.innerHTML = messages
      .map((m, index) => {
        if (m.role === "user") {
          return (
            '<div class="ait-row user">' +
            '<div class="ait-bubble user">' + esc(m.content) + "</div>" +
            '<div class="ait-avatar me">You</div>' +
            "</div>"
          );
        }
        let inner = m.quiz ? formatQuiz(m, index) : formatLecture(m, index);
        if (!m.error && messages[index - 1]) inner = picturesFor(messages[index - 1].content) + inner;
        if (!m.error) inner += extrasFor(m, index);
        if (m.error) {
          if (m.code === "LOGIN") inner += '<button type="button" class="ait-chip ait-login">Log in</button>';
          else if (m.code !== "QUOTA" && m.code !== "VERIFY" && index === messages.length - 1) inner += '<button type="button" class="ait-chip ait-retry">Try again</button>';
        }
        return '<div class="ait-row"><div class="ait-avatar bot">AI</div><div class="ait-bubble bot">' + inner + "</div></div>";
      })
      .join("");
  }

  // Bring the newest question to the top so the answer reads from its start
  function showLatest() {
    const rows = document.querySelectorAll("#aitMessages .ait-row.user");
    if (rows.length) rows[rows.length - 1].scrollIntoView({ block: "start" });
  }

  function renderSuggestions() {
    const el = document.getElementById("aitSuggestions");
    if (!el) return;
    if (messages.length > 2) {
      el.innerHTML = "";
      return;
    }
    const chips = [
      ["Medicine", "Explain diabetic ketoacidosis"],
      ["Nursing care", "Nursing care for pneumonia"],
      ["Pharmacology", "How does heparin work?"],
      ["Midwifery", "Stages of labour"],
      ["Paediatrics", "Signs of dehydration in a child"],
      ["Exam practice", "Give me a practice question"],
    ];
    el.innerHTML = chips
      .map(([topic, q]) => '<button type="button" class="ait-chip" data-ait-q="' + esc(q) + '"><small>' + esc(topic) + "</small>" + esc(q) + "</button>")
      .join("");
  }

  function showTyping(on) {
    const box = document.getElementById("aitMessages");
    if (!box) return;
    const old = document.getElementById("aitTypingRow");
    if (old) old.remove();
    if (!on) return;
    const row = document.createElement("div");
    row.id = "aitTypingRow";
    row.className = "ait-row";
    row.innerHTML =
      '<div class="ait-avatar bot">AI</div>' +
      '<div class="ait-bubble bot"><span class="ait-typing"><i></i><i></i><i></i></span></div>';
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;
  }

  async function sendText(text, extra) {
    const q = String(text || "").trim();
    extra = extra || {};
    if (!q || sending) return;
    sending = true;
    const sendBtn = document.getElementById("aitSend");
    if (sendBtn) sendBtn.disabled = true;

    if (storeKey() !== loadedKey) loadState();
    const chat = messages;
    const prior = chat.slice();
    chat.push({ role: "user", content: q, task: extra.task, topic: extra.topic, at: Date.now() });
    renderMessages();
    renderSuggestions();
    showTyping(true);
    showLatest();

    let reply;
    try {
      const data = await callVaultAI(q, prior, extra);
      const topic = extra.topic || q;
      reply = { role: "assistant", topic: topic, sources: data.sources || [], at: Date.now() };
      if (data.quiz) {
        reply.quiz = data.quiz;
        reply.picks = {};
        reply.cadre = data.cadre;
        reply.start = takeNumbers(data.quiz.length);
        // What the tutor remembers of the quiz for follow-up questions
        reply.content = data.quiz.map((x, i) => (reply.start + i) + ". " + x.stem + " Answer: " + x.options[x.answer]).join("\n");
      } else {
        reply.content = String(data.answer).trim();
      }
    } catch (e) {
      reply = {
        role: "assistant",
        content: (e && e.friendly) || "The tutor could not answer just now. Check your connection and try again.",
        code: (e && e.code) || "",
        error: true,
        at: Date.now(),
      };
    }

    showTyping(false);
    // Ignore the reply if the chat was cleared or the account changed while waiting
    if (chat === messages && storeKey() === loadedKey) {
      messages.push(reply);
      saveState();
      renderMessages();
      renderSuggestions();
      showLatest();
    }

    sending = false;
    if (sendBtn) sendBtn.disabled = false;
    const input = document.getElementById("aitInput");
    if (input) {
      input.value = "";
      input.style.height = "auto";
    }
  }

  let bound = false;

  function bindUI() {
    if (bound) return;
    bound = true;
    const box = document.getElementById("aitMessages");
    box.addEventListener("toggle", (e) => {
      const d = e.target;
      const m = messages[d.getAttribute && d.getAttribute("data-msg")];
      if (!m) return;
      const i = Number(d.getAttribute("data-sec"));
      m.open = (m.open || []).filter((n) => n !== i);
      if (d.open) m.open.push(i);
      const wrap = d.parentNode;
      const all = wrap.querySelectorAll("details");
      wrap.querySelector(".ait-toggle-all").textContent = m.open.length === all.length ? "Close all" : "Open all";
      saveState();
    }, true);
    box.addEventListener("click", (e) => {
      const all = e.target.closest(".ait-toggle-all");
      if (all) {
        const items = all.parentNode.querySelectorAll("details");
        const openIt = all.textContent === "Open all";
        items.forEach((d) => { d.open = openIt; });
        return;
      }
      const opt = e.target.closest(".ait-opt");
      if (opt) {
        const row = opt.closest(".ait-row");
        const m = messages[Array.prototype.indexOf.call(box.children, row)];
        if (m && m.quiz) {
          m.picks[opt.getAttribute("data-q")] = Number(opt.getAttribute("data-o"));
          saveState();
          const y = window.scrollY;
          renderMessages();
          window.scrollTo(0, y);
        }
        return;
      }
      const act = e.target.closest("[data-act]");
      if (act) {
        const holder = act.closest("[data-msg]");
        const index = Number(holder.getAttribute("data-msg"));
        const m = messages[index];
        if (!m) return;
        const what = act.getAttribute("data-act");
        const labels = { quiz: "Quiz me on this", simpler: "Explain that more simply", case: "Give me a case scenario on this" };
        if (labels[what]) sendText(labels[what], { task: what, topic: m.topic });
        else if (what === "save") printAnswer(m, index);
        else if (what === "report") {
          m.reporting = !m.reporting;
          const y = window.scrollY;
          renderMessages();
          window.scrollTo(0, y);
        } else if (what === "send-report") sendReport(m, holder);
        return;
      }
      if (e.target.closest(".ait-login") && typeof openAccountModal === "function") openAccountModal();
      if (e.target.closest(".ait-retry") && !sending) {
        const failed = messages.pop();
        const asked = messages.pop();
        if (failed && asked) sendText(asked.content, { task: asked.task, topic: asked.topic });
      }
    });
    const input = document.getElementById("aitInput");
    const send = document.getElementById("aitSend");
    const clear = document.getElementById("aitClear");
    const neu = document.getElementById("aitNewChat");
    const sug = document.getElementById("aitSuggestions");
    const level = document.getElementById("aitCadre");
    if (level) {
      level.value = cadre();
      level.onchange = () => { try { localStorage.setItem("nv-ai-cadre", level.value); } catch (e) {} };
    }

    if (send) send.onclick = () => sendText(input && input.value);
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendText(input.value);
        }
      });
      input.addEventListener("input", () => {
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 120) + "px";
      });
    }
    if (clear) {
      clear.onclick = () => {
        if (!confirm("Clear this conversation?")) return;
        messages = [];
        saveState();
        renderMessages();
        renderSuggestions();
      };
    }
    if (neu) {
      neu.onclick = () => {
        messages = [];
        saveState();
        renderMessages();
        renderSuggestions();
        if (input) input.focus();
      };
    }
    if (sug) {
      sug.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-ait-q]");
        if (!btn) return;
        sendText(btn.getAttribute("data-ait-q"));
      });
    }
  }

  // ---------- Routing + side nav (non-invasive) ----------
  function openAiTutorPage() {
    ensurePage();
    injectStyles();
    // Prefer official setPage if available
    if (typeof setPage === "function") {
      try {
        setPage("ai-tutor", "Vault Tutor — NurseVault");
      } catch (e) {
        document.body.dataset.page = "ai-tutor";
        document.body.classList.add("sub-page");
        document.title = "Vault Tutor — NurseVault";
      }
    } else {
      document.body.dataset.page = "ai-tutor";
      document.body.classList.add("sub-page");
      document.title = "Vault Tutor — NurseVault";
    }
    // Force show in case setPage does not know ai-tutor
    document.body.dataset.page = "ai-tutor";
    document.body.classList.add("sub-page");
    injectSideNavLink();
    loadState();
    renderMessages();
    renderSuggestions();
    bindUI();
    window.scrollTo(0, 0);
    setTimeout(() => {
      const input = document.getElementById("aitInput");
      if (input) input.focus();
    }, 80);
  }

  function injectSideNavLink() {
    const list = document.getElementById("sideNavList");
    if (!list) return;

    // Match real sidebar items: div.cat-item > span.cat-icon > svg + label
    const isActive = (document.body.dataset.page === "ai-tutor") ||
      (location.hash || "").indexOf("ai-tutor") !== -1;

    let el = list.querySelector('[data-ait-link="1"]');
    if (!el) {
      el = document.createElement("div");
      el.className = "cat-item";
      el.setAttribute("data-ait-link", "1");
      el.setAttribute("data-cat", "ai-tutor");
      el.style.setProperty("--c", "#B43C72");
      el.setAttribute("data-on-click", "location.hash='#/ai-tutor'");
      el.innerHTML =
        '<span class="cat-icon">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 3l1.4 4.2L18 8.6l-4.2 1.4L12 14l-1.4-4.2L6 8.6l4.2-1.4L12 3z" fill="currentColor" fill-opacity=".28"/>' +
        '<path d="M19 13.2l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1z" fill="currentColor" fill-opacity=".4"/>' +
        '<path d="M4.5 14.5c1.2 2.8 3.8 4.5 7.5 4.5s6.3-1.7 7.5-4.5"/>' +
        '<circle cx="9" cy="10.5" r=".9" fill="currentColor" stroke="none"/>' +
        '<circle cx="15" cy="10.5" r=".9" fill="currentColor" stroke="none"/>' +
        "</svg>" +
        "</span>" +
        "<span>Vault Tutor</span>";
      // Place after Dashboard (first item) when present
      const first = list.querySelector(".cat-item");
      if (first && first.nextSibling) list.insertBefore(el, first.nextSibling);
      else if (first) list.appendChild(el);
      else list.appendChild(el);

      el.addEventListener("click", function (e) {
        e.preventDefault();
        location.hash = "#/ai-tutor";
      });
    }

    el.classList.toggle("active", !!isActive);
  }

  // Tile on the "Resource library" (Categories) page
  function injectCategoryTile() {
    const grid = document.getElementById("categoriesGrid");
    if (!grid || !grid.firstElementChild || grid.querySelector("[data-ait-tile]")) return;
    const tile = document.createElement("a");
    tile.className = "cat-tile";
    tile.href = "#/ai-tutor";
    tile.setAttribute("data-ait-tile", "1");
    tile.style.setProperty("--c", "#B43C72");
    tile.innerHTML =
      '<span class="cat-tile-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 13l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13z"/></svg></span>' +
      "<h3>Vault Tutor</h3>" +
      "<p>Ask any nursing topic and get a short answer, then subtopics you can open like a lecture.</p>" +
      '<span class="cat-tile-count">Ask a question</span>';
    grid.insertBefore(tile, grid.firstElementChild.nextSibling);
  }

  function onHash() {
    const h = (location.hash || "").replace(/^#/, "");
    if (h === "/ai-tutor" || h === "ai-tutor") {
      openAiTutorPage();
    }
  }

  function boot() {
    loadLibrary();
    injectStyles();
    ensurePage();
    injectSideNavLink();
    onHash();

    window.addEventListener("hashchange", onHash);

    injectCategoryTile();
    const grid = document.getElementById("categoriesGrid");
    if (grid && typeof MutationObserver !== "undefined") {
      new MutationObserver(injectCategoryTile).observe(grid, { childList: true });
    }

    // Swap the visible chat if someone logs in or out while the tutor is open
    setInterval(() => {
      if (document.body.dataset.page === "ai-tutor" && !sending && storeKey() !== loadedKey) {
        loadState();
        renderMessages();
        renderSuggestions();
      }
    }, 1000);

    // Re-inject nav link when main app re-renders sidebar
    const list = document.getElementById("sideNavList");
    if (list && typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(() => injectSideNavLink());
      mo.observe(list, { childList: true });
    }

    // Periodic gentle reinjection in case renderSideNav runs later
    let tries = 0;
    const t = setInterval(() => {
      injectSideNavLink();
      if (++tries > 20) clearInterval(t);
    }, 500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // Public hooks
  window.openAiTutorPage = openAiTutorPage;
  window.NV_AI_TUTOR = { open: openAiTutorPage, send: sendText };
})();
