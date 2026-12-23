/**
 * NurseVault AI Tutor
 * Free-form nursing tutor chat. Integrates with existing site routing + design system.
 * Uses https://ai.nursevault.co.ke when available; falls back to rich local answers.
 */
(function () {
  "use strict";

  const AI_URL = "https://ai.nursevault.co.ke";
  const STORAGE_KEY = "nv-ai-tutor-v1";
  const MAX_HISTORY = 40;

  // ---------- Local knowledge (fallback when API unavailable) ----------
  function localAnswer(q) {
    const lower = String(q || "").toLowerCase();

    if (/stage[s]?\s+of\s+labou?r|labou?r\s+stage/.test(lower)) {
      return (
        "Labour has four stages:\n\n" +
        "1. First stage — onset of true labour to full cervical dilation (10 cm). Latent then active phase.\n" +
        "2. Second stage — full dilation to birth of the baby.\n" +
        "3. Third stage — birth of the baby to delivery of the placenta.\n" +
        "4. Fourth stage — first 1–2 hours after the placenta (immediate postpartum).\n\n" +
        "Key point: second stage begins only at full dilatation (10 cm). Ask if you want assessments or interventions for any stage."
      );
    }
    if (/true\s+labou?r|false\s+labou?r|braxton/.test(lower)) {
      return (
        "True labour vs false labour:\n\n" +
        "True labour\n" +
        "• Regular contractions that get stronger, longer and closer together\n" +
        "• Progressive cervical dilation and effacement\n" +
        "• Pain often starts in the back and moves forward\n" +
        "• Not relieved by rest or walking\n\n" +
        "False labour (Braxton Hicks)\n" +
        "• Irregular contractions\n" +
        "• No cervical change\n" +
        "• Often eases with rest, hydration or position change\n\n" +
        "Clinical rule: only progressive cervical change confirms true labour."
      );
    }
    if (/pph|postpartum\s+h(a)?emorrhage|bleeding\s+after\s+birth|4\s*t'?s|four\s*t/.test(lower)) {
      return (
        "Postpartum haemorrhage (PPH)\n\n" +
        "Usually defined as blood loss >500 mL after vaginal birth or >1000 mL after caesarean.\n\n" +
        "4 T’s (causes):\n" +
        "1. Tone — uterine atony (most common)\n" +
        "2. Trauma — lacerations, haematoma, rupture\n" +
        "3. Tissue — retained placenta or clots\n" +
        "4. Thrombin — coagulopathy\n\n" +
        "Immediate nursing priorities: call for help, continuous fundal massage, ensure oxytocin is running, monitor vitals, prepare for further intervention. Follow your facility emergency obstetric protocol."
      );
    }
    if (/nclex|high[\s-]?yield|exam\s+point/.test(lower)) {
      return (
        "High-yield points for labour nursing:\n\n" +
        "• Differentiate true vs false labour (cervical change is the key)\n" +
        "• Know the four stages and expected progress\n" +
        "• Fetal heart rate monitoring is a core assessment\n" +
        "• Danger signs: prolonged labour, fetal distress, cord prolapse, PPH\n" +
        "• Encourage mobility and upright positions in the first stage when safe\n" +
        "• Never leave a mother unattended in the second stage\n\n" +
        "Say “give me a practice question” if you want to test yourself."
      );
    }
    if (/kenya|moh|guideline|partograph|amtsl|active\s+management/.test(lower)) {
      return (
        "Kenyan clinical context (labour):\n\n" +
        "Management follows Ministry of Health reproductive health guidance.\n\n" +
        "Core principles:\n" +
        "• Skilled birth attendance in a health facility\n" +
        "• Partograph to monitor progress of labour\n" +
        "• Respectful maternity care and continuous support\n" +
        "• Active management of the third stage of labour (AMTSL) to prevent PPH\n" +
        "• Timely recognition and referral of complications\n\n" +
        "Ask for the steps of AMTSL or partograph interpretation if you need them."
      );
    }
    if (/quiz|practice\s+question|test\s+me|mcq/.test(lower)) {
      return (
        "Practice question:\n\n" +
        "A nurse is caring for a client in the first stage of labour. Which finding indicates progression from the latent to the active phase?\n\n" +
        "A. Contractions every 5–10 minutes lasting 30 seconds\n" +
        "B. Cervical dilation of 4 cm with regular contractions every 3–5 minutes\n" +
        "C. Strong urge to push and bearing-down efforts\n" +
        "D. Delivery of the placenta\n\n" +
        "Reply with A, B, C or D and I will explain."
      );
    }
    if (/^b\b|option\s*b|answer\s*b/.test(lower.trim()) || lower.trim() === "b") {
      return (
        "Correct — B.\n\n" +
        "Active phase of the first stage is marked by progressive cervical dilation (commonly from about 4–6 cm onward depending on the guideline used) with stronger, more regular contractions. " +
        "A describes early/latent pattern, C is second stage, D is third stage."
      );
    }

    return (
      "I can help with nursing topics such as:\n\n" +
      "• Labour & delivery (stages, true vs false labour, assessments)\n" +
      "• Complications (PPH, fetal distress, cord prolapse)\n" +
      "• NCLEX / NCK-style high-yield points and practice questions\n" +
      "• Kenyan guidelines (partograph, AMTSL, respectful care)\n" +
      "• Drug concepts, care planning and ward reasoning\n\n" +
      "Ask a specific question, for example:\n" +
      "“Explain the stages of labour simply”\n" +
      "“What are the 4 T’s of PPH?”\n" +
      "“Give me a practice question on labour”"
    );
  }

  // ---------- API call (uses existing NurseVault AI worker) ----------
  async function callVaultAI(userText, history) {
    const prior = (history || [])
      .filter((m) => m.role === "user" || m.role === "assistant")
      .slice(-8)
      .map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 1200),
      }));

    const body = {
      mode: "explain",
      isFollowUp: true,
      userQuestion: String(userText || "").slice(0, 2000),
      question: "General nursing tutoring session (NurseVault AI Tutor).",
      options: [],
      correctAnswer: "",
      explanation: "",
      history: prior,
    };

    const headers = {
      "Content-Type": "application/json",
    };

    // Attach session if the main app exposed one
    try {
      if (typeof sessionInfo !== "undefined" && sessionInfo && sessionInfo.token) {
        headers["Authorization"] = "Bearer " + sessionInfo.token;
      }
      const sess = localStorage.getItem("nv_session");
      if (sess) headers["X-NV-Session"] = sess.slice(0, 500);
    } catch (e) {}

    const res = await fetch(AI_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      credentials: "include",
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "AI request failed (" + res.status + ")");
    }
    const data = await res.json();
    const text =
      data.answer ||
      data.explanation ||
      data.reply ||
      data.text ||
      data.content ||
      "";
    if (!String(text).trim()) throw new Error("Empty AI response");
    return String(text).trim();
  }

  // ---------- State ----------
  let messages = [];
  let sending = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.messages)) messages = parsed.messages.slice(-MAX_HISTORY);
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ messages: messages.slice(-MAX_HISTORY) })
      );
    } catch (e) {}
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatReply(text) {
    // Light formatting: paragraphs + simple lists
    const lines = String(text || "").split(/\n+/);
    let html = "";
    let inList = false;
    lines.forEach((line) => {
      const t = line.trim();
      if (!t) return;
      if (/^[•\-\*]\s+/.test(t) || /^\d+[\.)]\s+/.test(t)) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += "<li>" + esc(t.replace(/^[•\-\*]\s+/, "").replace(/^\d+[\.)]\s+/, "")) + "</li>";
      } else {
        if (inList) {
          html += "</ul>";
          inList = false;
        }
        html += "<p>" + esc(t) + "</p>";
      }
    });
    if (inList) html += "</ul>";
    return html || "<p>" + esc(text) + "</p>";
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
      '      <div><div class="ait-title">AI Tutor</div><div class="ait-sub">Ask any nursing question · NCLEX / NCK · Kenya</div></div>' +
      "    </div>" +
      '    <div class="ait-top-actions">' +
      '      <button type="button" class="ait-ghost" id="aitNewChat">New chat</button>' +
      '      <button type="button" class="ait-ghost" id="aitClear">Clear</button>' +
      "    </div>" +
      "  </div>" +
      '  <div class="ait-messages" id="aitMessages" role="log" aria-live="polite"></div>' +
      '  <div class="ait-suggestions" id="aitSuggestions"></div>' +
      '  <div class="ait-composer">' +
      '    <div class="ait-input-wrap">' +
      '      <textarea id="aitInput" rows="1" placeholder="Ask about labour, PPH, NCK topics, guidelines…"></textarea>' +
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
        background:color-mix(in srgb,var(--green) 16%,var(--surface));
        color:var(--green-dark);display:flex;align-items:center;justify-content:center;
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
      .ait-avatar.bot{background:var(--green);color:var(--btn-fill-ink)}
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

      @media(max-width:760px){
        .ait-shell{min-height:calc(100vh - 100px);padding:12px 12px 0}
        .ait-title{font-size:1.05rem}
      }
    `;
    document.head.appendChild(style);
  }

  function renderMessages() {
    const box = document.getElementById("aitMessages");
    if (!box) return;
    if (!messages.length) {
      box.innerHTML =
        '<div class="ait-row">' +
        '<div class="ait-avatar bot">AI</div>' +
        '<div class="ait-bubble bot">' +
        "<p><strong>Welcome to NurseVault AI Tutor.</strong></p>" +
        "<p>Ask anything about nursing concepts, labour, complications, NCK/NCLEX points, or Kenyan clinical guidelines.</p>" +
        "</div></div>";
      return;
    }
    box.innerHTML = messages
      .map((m) => {
        if (m.role === "user") {
          return (
            '<div class="ait-row user">' +
            '<div class="ait-bubble user">' +
            esc(m.content) +
            "</div>" +
            '<div class="ait-avatar me">You</div>' +
            "</div>"
          );
        }
        return (
          '<div class="ait-row">' +
          '<div class="ait-avatar bot">AI</div>' +
          '<div class="ait-bubble bot">' +
          formatReply(m.content) +
          "</div></div>"
        );
      })
      .join("");
    box.scrollTop = box.scrollHeight;
  }

  function renderSuggestions() {
    const el = document.getElementById("aitSuggestions");
    if (!el) return;
    if (messages.length > 2) {
      el.innerHTML = "";
      return;
    }
    const chips = [
      "Explain the stages of labour",
      "True vs false labour",
      "4 T's of postpartum haemorrhage",
      "NCLEX high-yield points for labour",
      "Kenyan guidelines for third stage",
      "Give me a practice question",
    ];
    el.innerHTML = chips
      .map(
        (c) =>
          '<button type="button" class="ait-chip" data-ait-q="' +
          esc(c) +
          '">' +
          esc(c) +
          "</button>"
      )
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

  async function sendText(text) {
    const q = String(text || "").trim();
    if (!q || sending) return;
    sending = true;
    const sendBtn = document.getElementById("aitSend");
    if (sendBtn) sendBtn.disabled = true;

    messages.push({ role: "user", content: q, at: Date.now() });
    renderMessages();
    renderSuggestions();
    showTyping(true);

    let reply = "";
    try {
      reply = await callVaultAI(q, messages);
    } catch (e) {
      // Graceful fallback — still useful offline / rate-limited
      reply = localAnswer(q);
      if (e && /429|Too many/i.test(String(e.message))) {
        reply =
          "You have reached the current AI limit for this network or account. Here is a local summary instead:\n\n" +
          reply;
      }
    }

    showTyping(false);
    messages.push({ role: "assistant", content: reply, at: Date.now() });
    saveState();
    renderMessages();
    renderSuggestions();

    sending = false;
    if (sendBtn) sendBtn.disabled = false;
    const input = document.getElementById("aitInput");
    if (input) {
      input.value = "";
      input.focus();
    }
  }

  function bindUI() {
    const input = document.getElementById("aitInput");
    const send = document.getElementById("aitSend");
    const clear = document.getElementById("aitClear");
    const neu = document.getElementById("aitNewChat");
    const sug = document.getElementById("aitSuggestions");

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
    const page = ensurePage();
    injectStyles();
    // Prefer official setPage if available
    if (typeof setPage === "function") {
      try {
        setPage("ai-tutor", "AI Tutor — NurseVault");
      } catch (e) {
        document.body.dataset.page = "ai-tutor";
        document.body.classList.add("sub-page");
        document.title = "AI Tutor — NurseVault";
      }
    } else {
      document.body.dataset.page = "ai-tutor";
      document.body.classList.add("sub-page");
      document.title = "AI Tutor — NurseVault";
    }
    // Force show in case setPage does not know ai-tutor
    document.body.dataset.page = "ai-tutor";
    document.body.classList.add("sub-page");
    if (page) {
      page.style.display = "block";
      page.style.visibility = "visible";
    }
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
      el.style.setProperty("--c", "var(--blue)");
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
        "<span>AI Tutor</span>";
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

  function onHash() {
    const h = (location.hash || "").replace(/^#/, "");
    if (h === "/ai-tutor" || h === "ai-tutor") {
      openAiTutorPage();
    }
  }

  function boot() {
    injectStyles();
    ensurePage();
    injectSideNavLink();
    onHash();

    window.addEventListener("hashchange", onHash);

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
