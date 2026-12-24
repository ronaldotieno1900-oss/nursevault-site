/**
 * NurseVault voice: microphone input and read-aloud for Vault Tutor and the NCK "Ask Vault AI" panel.
 * Uses the speech features built into the browser, so nothing is charged per use.
 */
(function () {
  "use strict";

  const synth = window.speechSynthesis;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  const svg = (paths) => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  const ICON = {
    mic: svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8"/>'),
    speaker: svg('<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
    stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
  };

  const style = document.createElement("style");
  style.textContent = `
    .nv-mic{width:40px;height:40px;flex:none;border-radius:50%;border:1.5px solid #B43C72;background:var(--surface);color:#B43C72;display:inline-flex;align-items:center;justify-content:center}
    .nv-mic.on{background:#B43C72;color:#fff;animation:nvPulse 1.2s infinite}
    @keyframes nvPulse{0%{box-shadow:0 0 0 0 rgba(180,60,114,.55)}100%{box-shadow:0 0 0 10px rgba(180,60,114,0)}}
    .nv-say{display:inline-flex!important;align-items:center;gap:6px}
    .nv-say svg{color:#B43C72}
    .nv-voice-msg{position:fixed;left:50%;transform:translateX(-50%);bottom:210px;z-index:9999;max-width:90vw;padding:9px 14px;border-radius:999px;background:#173F35;color:#fff;font-size:.82rem;text-align:center}
  `;
  document.head.appendChild(style);

  function notice(text) {
    document.querySelectorAll(".nv-voice-msg").forEach((n) => n.remove());
    const el = document.createElement("div");
    el.className = "nv-voice-msg";
    el.setAttribute("role", "status");
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  // ---------- Voice output ----------
  let run = 0;
  let speaking = "";

  const label = (on) => (on ? ICON.stop + "<span>Stop</span>" : ICON.speaker + "<span>Listen</span>");

  function resetButtons() {
    document.querySelectorAll(".nv-say").forEach((b) => { b.innerHTML = label(false); });
  }

  function stop() {
    run++;
    speaking = "";
    if (synth) synth.cancel();
    resetButtons();
  }

  function pickVoice() {
    const voices = synth.getVoices() || [];
    return voices.find((v) => /en[-_](KE|NG|ZA|GH|UG|TZ)/i.test(v.lang)) ||
      voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang));
  }

  function say(text, button) {
    if (!synth) { notice("Read-aloud is not supported in this browser."); return; }
    const clean = String(text || "").replace(/\[\/?flow\]|[*_#>`\[\]|↓✓✗]+/g, " ").replace(/\s+/g, " ").trim();
    const same = speaking === clean;
    stop();
    if (same || !clean) return;
    // Short pieces: some browsers cut off one very long reading partway
    const pieces = [];
    (clean.match(/[^.!?]+[.!?]*/g) || [clean]).forEach((s) => {
      for (let part = s.trim(); part; ) {
        let cut = part.length <= 200 ? part.length : part.lastIndexOf(" ", 200);
        if (cut <= 0) cut = 200;
        pieces.push(part.slice(0, cut));
        part = part.slice(cut).trim();
      }
    });
    speaking = clean;
    const mine = ++run;
    const voice = pickVoice();
    pieces.forEach((piece, i) => {
      const u = new SpeechSynthesisUtterance(piece);
      u.rate = 0.95;
      u.lang = voice ? voice.lang : "en-GB";
      if (voice) u.voice = voice;
      u.onend = () => { if (mine === run && i === pieces.length - 1) stop(); };
      u.onerror = () => { if (mine === run) stop(); };
      synth.speak(u);
    });
    if (button) button.innerHTML = label(true);
  }

  // ---------- Voice input ----------
  let listening = null;

  // getInput is called again for each result, in case the page redraws the box
  function listen(button, getInput) {
    if (listening) { listening.stop(); return; }
    stop(); // do not record our own reading
    const rec = new Recognition();
    rec.lang = "en-KE";
    rec.interimResults = true;
    const before = (getInput() || {}).value || "";
    const off = () => {
      listening = null;
      document.querySelectorAll(".nv-mic").forEach((b) => b.classList.remove("on"));
    };
    rec.onresult = (e) => {
      const input = getInput();
      if (!input) return;
      const heard = Array.from(e.results).map((r) => r[0].transcript).join("");
      input.value = (before ? before + " " : "") + heard;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") notice("Allow the microphone for this site to speak your question.");
      else if (e.error === "no-speech") notice("I did not hear anything. Tap the mic and try again.");
      else if (e.error !== "aborted") notice("Voice input is not available just now. Please type instead.");
    };
    rec.onend = off;
    try {
      rec.start();
      listening = rec;
      button.classList.add("on");
      notice("Listening… check the words, then send.");
    } catch (e) { off(); }
  }

  function micButton(getInput) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nv-mic";
    b.setAttribute("aria-label", "Speak your question");
    b.title = "Speak your question";
    b.innerHTML = ICON.mic;
    b.addEventListener("click", () => listen(b, getInput));
    return b;
  }

  // ---------- Add the buttons wherever the chat or the exam panel appears ----------
  function readableText(bubble) {
    const copy = bubble.cloneNode(true);
    copy.querySelectorAll(".ait-actions,.ait-report,.ait-related,.ait-toggle-all,.ait-source,.ait-tag").forEach((el) => el.remove());
    return Array.from(copy.querySelectorAll("p,li,summary,figcaption,.ait-node,.ait-opt"))
      .map((el) => el.textContent.trim().replace(/[.:]?$/, "."))
      .join(" ");
  }

  function decorate() {
    if (Recognition) {
      const send = document.getElementById("aitSend");
      if (send && !send.parentNode.querySelector(".nv-mic")) {
        send.parentNode.insertBefore(micButton(() => document.getElementById("aitInput")), send);
      }
      document.querySelectorAll(".nck-ai-followup").forEach((row) => {
        const input = row.querySelector(".nck-ai-input");
        if (!input || input.disabled || row.querySelector(".nv-mic")) return;
        const id = input.id;
        input.after(micButton(() => document.getElementById(id)));
      });
    }
    if (synth) {
      document.querySelectorAll("#aitMessages .ait-actions").forEach((row) => {
        if (row.querySelector(".nv-say")) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ait-chip nv-say";
        b.innerHTML = label(false);
        b.addEventListener("click", () => say(readableText(b.closest(".ait-bubble")), b));
        row.prepend(b);
      });
      // Give the exam panel's existing Listen button the same icons
      document.querySelectorAll(".nck-ai-listen").forEach((b) => {
        b.classList.add("nv-say");
        if (!b.querySelector("svg")) b.innerHTML = label(/Stop/.test(b.textContent));
      });
    }
  }

  // The exam panel uses the same reader, so long explanations are not cut off
  if (synth && typeof window.nckSpeak === "function") window.nckSpeak = say;

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; decorate(); });
  }).observe(document.body, { childList: true, subtree: true });
  decorate();

  window.addEventListener("hashchange", () => { stop(); if (listening) listening.stop(); });
  document.addEventListener("click", (e) => {
    if (e.target.closest("#aitClear,#aitNewChat")) stop();
    if (e.target.closest("#aitSend") && listening) listening.stop();
  });
})();
