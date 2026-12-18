/* NurseVault: Question of the Day card (home page).
   Reads the question from the NCK Worker (GET /qotd). Everything on the card is built with DOM calls and
   textContent, never innerHTML, so question text from the bank can never inject markup.
   Buttons use data-on-click, which nv-events.js runs (CSP-safe), so the four nvQotd* functions are global. */
(function () {
  "use strict";
  var KEY = "nv-qotd-v1";
  var CADRES = ["KRCHN", "BScN"];
  var LETTERS = "ABCD";
  var SITE = "https://nursevault.co.ke/";
  var card = null, tick = null, io = null, started = false;
  var view = { cadre: "KRCHN", data: null, status: "idle" }; // status: idle | loading | ready | error

  // ---------- storage (every access is guarded: private mode / blocked storage must never break the page) ----------
  function readStore() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "{}");
      return o && typeof o === "object" ? o : {};
    } catch (e) { return {}; }
  }
  function writeStore(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignore */ } }

  // ---------- dates (East Africa Time, same as the server) ----------
  function eatToday() { return new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10); }
  function prevDay(ymd) { return new Date(Date.parse(ymd + "T00:00:00Z") - 86400000).toISOString().slice(0, 10); }
  function dateLabel(ymd) {
    try { return new Date(ymd + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); }
    catch (e) { return ymd; }
  }
  function streakNow(s, today) {
    // The streak is still alive if you answered today or yesterday; otherwise it has broken.
    return s.last === today || s.last === prevDay(today) ? Number(s.streak) || 0 : 0;
  }
  function countdown(nextAt) {
    var ms = Date.parse(nextAt) - Date.now();
    if (!(ms > 0)) return "soon";
    var m = Math.ceil(ms / 60000), h = Math.floor(m / 60);
    return h > 0 ? h + "h " + (m % 60) + "m" : m + "m";
  }

  // ---------- small DOM helper ----------
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
      if (k === "text") el.textContent = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }

  // ---------- data ----------
  function apiBase() {
    try {
      if (typeof NCK_BANK_API_URL !== "undefined" && NCK_BANK_API_URL && String(NCK_BANK_API_URL).indexOf("REPLACE") < 0) {
        return String(NCK_BANK_API_URL).replace(/\/$/, "");
      }
    } catch (e) { /* not defined */ }
    return "";
  }
  function validPayload(d) {
    var q = d && d.question;
    return !!(d && d.ok && /^\d{4}-\d{2}-\d{2}$/.test(String(d.date)) && q && typeof q.q === "string" &&
      Array.isArray(q.options) && q.options.length === 4 && typeof q.answer === "number" && q.answer >= 0 && q.answer < 4);
  }
  function cachedFor(cadre, date) {
    var c = (readStore().cache || {})[cadre];
    return c && c.date === date && validPayload(c) ? c : null;
  }
  function fetchQotd(cadre) {
    var base = apiBase();
    if (!base) return Promise.reject(new Error("not configured"));
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    return fetch(base + "/qotd?cadre=" + encodeURIComponent(cadre), ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (timer) clearTimeout(timer);
        if (!x.ok || !validPayload(x.d)) throw new Error("bad response");
        var s = readStore(), cache = {};
        cache[cadre] = x.d; // only keep the newest question per cadre
        s.cache = Object.assign({}, s.cache || {}, cache);
        writeStore(s);
        return x.d;
      }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  // ---------- answers + streak ----------
  function answerKey(date, cadre) { return date + "|" + cadre; }
  function savedAnswer(date, cadre) { return (readStore().answers || {})[answerKey(date, cadre)] || null; }
  function recordAnswer(date, cadre, picked, correct) {
    var s = readStore();
    s.answers = s.answers || {};
    s.answers[answerKey(date, cadre)] = { picked: picked, correct: !!correct };
    Object.keys(s.answers).forEach(function (k) { if (k.slice(0, 10) < prevDay(prevDay(date))) delete s.answers[k]; }); // keep ~3 days
    if (s.last !== date) { // the streak moves once per day, whichever cadre was answered
      s.streak = s.last === prevDay(date) ? (Number(s.streak) || 0) + 1 : 1;
      s.best = Math.max(Number(s.best) || 0, s.streak);
      s.last = date;
    }
    writeStore(s);
    return s;
  }

  // ---------- rendering ----------
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }
  function paint(kids, state) {
    stopTick();
    card.setAttribute("data-state", state);
    while (card.firstChild) card.removeChild(card.firstChild);
    kids.forEach(function (k) { card.appendChild(k); });
  }
  function header(date) {
    var s = readStore(), n = streakNow(s, date || eatToday());
    var cad = h("div", { class: "qd-cadre", role: "group", "aria-label": "Choose your cadre" }, CADRES.map(function (c) {
      return h("button", { type: "button", text: c, "aria-pressed": c === view.cadre ? "true" : "false", "data-on-click": "nvQotdCadre('" + c + "')" });
    }));
    return h("div", { class: "qd-top" }, [
      h("div", { class: "qd-eyebrow-row" }, [
        h("span", { class: "qd-eyebrow", text: "Question of the day" }),
        date ? h("span", { class: "qd-date", text: dateLabel(date) }) : null
      ]),
      h("div", { class: "qd-top-r" }, [
        h("span", { class: "qd-streak", title: "Days in a row you have answered the daily question" }, [
          h("span", { "aria-hidden": "true", text: n > 0 ? "\uD83D\uDD25" : "\u2728" }),
          h("span", { text: n > 0 ? n + "-day streak" : "Start your streak" })
        ]),
        cad
      ])
    ]);
  }
  function renderLoading() {
    paint([header(null), h("div", { class: "qd-skel", "aria-hidden": "true" }, [h("i"), h("i"), h("i")]),
      h("p", { class: "qd-foot", text: "Loading today\u2019s question\u2026" })], "loading");
  }
  function renderError(msg) {
    paint([header(null),
      h("p", { class: "qd-err", role: "alert", text: msg || "We couldn\u2019t load today\u2019s question. Check your connection and try again." }),
      h("div", { class: "qd-actions" }, [h("button", { type: "button", class: "qd-btn", text: "Try again", "data-on-click": "nvQotdRetry()" })])], "error");
  }
  function renderQuestion() {
    var d = view.data, q = d.question, ans = savedAnswer(d.date, d.cadre), done = !!ans;
    var list = h("div", { class: "qd-opts", role: "group", "aria-label": "Answer choices" }, q.options.map(function (text, i) {
      var cls = "qd-opt", label = "Option " + LETTERS[i] + ": " + text;
      if (done) {
        if (i === q.answer) { cls += " correct"; label += " (correct answer)"; }
        else if (i === ans.picked) { cls += " wrong"; label += " (your answer)"; }
        else cls += " dim";
      }
      return h("button", { type: "button", class: cls, "aria-label": label, "aria-disabled": done ? "true" : "false", "data-on-click": "nvQotdPick(" + i + ")" }, [
        h("span", { class: "qd-l", "aria-hidden": "true", text: done && i === q.answer ? "\u2713" : done && i === ans.picked ? "\u2715" : LETTERS[i] }),
        h("span", { class: "qd-t", text: String(text) })
      ]);
    }));
    var meta = [];
    if (q.topic) meta.push(h("span", { class: "qd-chip", text: q.topic }));
    if (q.difficulty) meta.push(h("span", { class: "qd-chip", text: q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1) }));
    var kids = [header(d.date), h("p", { class: "qd-q", id: "qd-q", text: q.q }), meta.length ? h("div", { class: "qd-meta" }, meta) : null, list];
    if (done) {
      var s = readStore(), n = streakNow(s, d.date);
      var next = h("span", { class: "qd-next", text: "Next question in " + countdown(d.nextAt) });
      kids.push(h("div", { class: "qd-result", role: "status" }, [
        h("p", { class: "qd-verdict" + (ans.correct ? " ok" : " no"), text: ans.correct ? "Correct! Well done." : "Not quite. The answer is " + LETTERS[q.answer] + "." }),
        q.explanation ? h("p", { class: "qd-expl", text: q.explanation }) : null,
        h("p", { class: "qd-streakmsg", text: (n > 1 ? "\uD83D\uDD25 " + n + " days in a row. Come back tomorrow to keep it going." : "\uD83D\uDD25 Streak started. Come back tomorrow to build it.") }),
        h("div", { class: "qd-actions" }, [
          h("a", { class: "qd-btn", href: "#/nck-prep", text: "Practise more in NCK Prep \u2192" }),
          h("button", { type: "button", class: "qd-btn ghost", text: "Share", "data-on-click": "nvQotdShare()" }),
          next
        ])
      ]));
      tick = setInterval(function () { next.textContent = "Next question in " + countdown(d.nextAt); }, 60000);
    }
    kids.push(h("p", { class: "qd-foot", text: "Free for everyone. A new question appears every day at midnight (East Africa Time)." }));
    paint(kids, done ? "answered" : "ready");
  }

  // ---------- loading ----------
  function show(cadre) {
    view.cadre = cadre;
    var s = readStore(); s.cadre = cadre; writeStore(s);
    var date = eatToday(), c = cachedFor(cadre, date);
    if (c) { view.data = c; view.status = "ready"; renderQuestion(); return; }
    view.status = "loading"; renderLoading();
    var asked = cadre;
    fetchQotd(cadre).then(function (d) {
      if (view.cadre !== asked) return; // the student switched cadre while this was loading
      view.data = d; view.status = "ready"; renderQuestion();
    }).catch(function () {
      if (view.cadre !== asked) return;
      view.status = "error"; renderError();
    });
  }
  function startCadre() {
    var s = readStore(), c = s.cadre;
    if (CADRES.indexOf(c) < 0) { try { c = localStorage.getItem("nv-nck-cadre"); } catch (e) { c = null; } }
    return CADRES.indexOf(c) >= 0 ? c : "KRCHN";
  }
  function begin() {
    if (started) return;
    started = true;
    show(startCadre());
    if (location.hash === "#qotd") setTimeout(function () { try { card.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { /* ignore */ } }, 500);
  }

  // ---------- handlers used by data-on-click ----------
  window.nvQotdPick = function (i) {
    if (view.status !== "ready" || !view.data) return;
    var d = view.data;
    if (savedAnswer(d.date, d.cadre)) return; // one attempt per day
    i = Number(i);
    if (!(i >= 0 && i < 4)) return;
    recordAnswer(d.date, d.cadre, i, i === d.question.answer);
    renderQuestion();
  };
  window.nvQotdCadre = function (c) { if (CADRES.indexOf(c) >= 0 && c !== view.cadre) show(c); };
  window.nvQotdRetry = function () { show(view.cadre); };
  window.nvQotdShare = function () {
    var d = view.data; if (!d) return;
    var ans = savedAnswer(d.date, d.cadre), n = streakNow(readStore(), d.date);
    var text = (ans && ans.correct ? "I got today\u2019s NurseVault Question of the Day right" : "Today\u2019s NurseVault Question of the Day got me") +
      (n > 1 ? " and I\u2019m on a " + n + "-day streak" : "") + ". Can you answer it?";
    var url = SITE + "#qotd";
    try {
      if (navigator.share) { navigator.share({ title: "NurseVault Question of the Day", text: text, url: url }).catch(function () {}); return; }
    } catch (e) { /* fall through to WhatsApp */ }
    try { window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener"); } catch (e) { /* ignore */ }
  };

  // ---------- start: only when the card is actually on screen (so inner pages never call the Worker) ----------
  function init() {
    card = document.getElementById("qdCard");
    if (!card) return;
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); begin(); }
      }, { rootMargin: "400px" });
      io.observe(card);
    } else { begin(); }
    // A tab left open past midnight shows yesterday's question: refresh when the student comes back to it.
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && started && view.data && view.data.date !== eatToday()) show(view.cadre);
    });
    window.addEventListener("hashchange", function () {
      if (location.hash === "#qotd" && card.offsetParent !== null) { begin(); try { card.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { /* ignore */ } }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
