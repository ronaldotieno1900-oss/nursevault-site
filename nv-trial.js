/* NurseVault: 3-day free trial.
   The server decides everything (GET /me returns a "trial" object); this file only shows it and calls POST /start-trial.
   One small card is added to the Dashboard overview and to the NCK Prep home page. app.js redraws both pages from
   time to time, so this file watches #products-grid and #nckRoot and puts the card back. Cards are built with DOM
   calls and textContent only, and the buttons use data-on-click, which nv-events.js runs (CSP-safe). */
(function () {
  "use strict";
  var DAY = 86400000, busy = false, lastSig = "";

  function info() { try { return sessionInfo; } catch (e) { return null; } }
  function toast(msg, kind) { try { showToast(msg, kind); } catch (e) { /* ignore */ } }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
      if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function daysLeft(t) { var ms = Date.parse(t.endsAt) - Date.now(); return ms > 0 ? Math.max(1, Math.ceil(ms / DAY)) : 0; }

  // What the card should say right now (null = no card).
  function offer() {
    var s = info();
    if (!s) return null;
    if (!s.loggedIn) return { key: "guest", text: "Try everything free for 3 days. No card needed.", btn: "Create free account", go: "nvTrialSignup()" };
    var t = s.trial;
    if (!t) return null;
    if (t.active) { var d = daysLeft(t); return { key: "active", text: "Free trial: " + (d > 1 ? d + " days left" : "last day"), btn: "See plans", go: "nvTrialPlans()", ghost: true }; }
    if (t.available) return { key: "ready", text: "Your 3-day free trial is ready. No card needed.", btn: "Start free trial", go: "nvTrialStart()" };
    if (t.needsVerify) return { key: "verify", text: "Confirm your email to unlock your 3-day free trial.", btn: "Resend email", go: "nvTrialVerify()", ghost: true };
    if (t.used && !s.subscriptionActive && t.endsAt && Date.now() - Date.parse(t.endsAt) < 7 * DAY) return { key: "ended", text: "Your free trial has ended.", btn: "See plans", go: "nvTrialPlans()" };
    return null;
  }
  function signature() {
    var s = info() || {}, t = s.trial || {};
    return [!!s.loggedIn, !!s.emailVerified, !!s.subscriptionActive, !!t.available, !!t.active, !!t.used, !!t.needsVerify, t.endsAt || ""].join("|");
  }
  function buildCard(o) {
    return h("div", { class: "nvt-card", "data-key": o.key, "data-sig": sigOf(o), role: "region", "aria-label": "Free trial" }, [
      h("span", { class: "nvt-ic", "aria-hidden": "true", text: "\uD83C\uDF81" }),
      h("p", { class: "nvt-t", text: o.text }),
      h("button", { type: "button", class: "nvt-btn" + (o.ghost ? " ghost" : ""), text: o.btn, "data-on-click": o.go })
    ]);
  }
  function sigOf(o) { return o.key + "|" + o.text + "|" + o.btn; }
  // Put the right card (or none) just after `anchor`. If the card is already right, touch nothing: on the NCK page the
  // card sits directly inside the element being watched, so any needless change would trigger the watcher again, forever.
  function place(container, anchor) {
    if (!container || !anchor) return;
    var old = container.querySelector(".nvt-card"), o = offer();
    if (!o) { if (old) old.parentNode.removeChild(old); return; }
    if (old && old.getAttribute("data-sig") === sigOf(o) && old.previousElementSibling === anchor) return;
    if (old) old.parentNode.removeChild(old);
    anchor.insertAdjacentElement("afterend", buildCard(o));
  }
  function mountDash() {
    var grid = document.getElementById("products-grid"), d = grid && grid.querySelector(".page-dash");
    if (!d) return;
    place(d, d.querySelector(".page-dash-banner"));
  }
  function mountNck() {
    var root = document.getElementById("nckRoot");
    if (!root) return;
    var head = root.querySelector(".nck-welcome");
    if (!head) return; // inside a practice run, or the page is not drawn yet
    var tab = ""; try { tab = NCK.tab || ""; } catch (e) { /* ignore */ }
    if (["practice", "papers", "mock", "progress", "plan", "dates"].indexOf(tab) >= 0) { var x = root.querySelector(".nvt-card"); if (x) x.parentNode.removeChild(x); return; } // home tab only
    place(root, head);
  }
  function renderAll() { lastSig = signature(); mountDash(); mountNck(); }
  function refreshSession() {
    try { if (typeof checkSession === "function") return Promise.resolve(checkSession()).catch(function () {}); } catch (e) { /* ignore */ }
    return Promise.resolve();
  }

  // ---------- handlers used by data-on-click ----------
  window.nvTrialStart = function () {
    if (busy) return Promise.resolve(false);
    busy = true;
    Array.prototype.forEach.call(document.querySelectorAll(".nvt-btn"), function (b) { b.setAttribute("aria-disabled", "true"); b.textContent = "Starting\u2026"; });
    var done = function () { // draw the cards fresh so the "Starting..." buttons go back to normal
      busy = false;
      Array.prototype.forEach.call(document.querySelectorAll(".nvt-card"), function (n) { n.parentNode.removeChild(n); });
      renderAll();
    };
    return nvAuthFetch(AUTH_URL + "/start-trial", { method: "POST" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.ok && x.d && x.d.ok) {
          return refreshSession().then(function () { toast("Your 3-day free trial has started. Everything is unlocked.", "ok"); done(); return true; });
        }
        toast((x.d && x.d.error) || "Could not start your trial. Please try again.", "err");
        return refreshSession().then(function () { done(); return false; });
      }, function () { toast("Could not reach the server.", "err"); done(); return false; });
  };
  window.nvTrialSignup = function () { try { openAccountModal(); switchAccountTab("signup"); } catch (e) { /* ignore */ } };
  window.nvTrialVerify = function () { try { resendVerification(); } catch (e) { /* ignore */ } };
  window.nvTrialPlans = function () { try { goToSection("subscribe"); } catch (e) { /* ignore */ } };

  // ---------- keep the cards in step with the page and the session ----------
  function tickCheck() { if (signature() !== lastSig) renderAll(); }
  function init() {
    renderAll();
    var grid = document.getElementById("products-grid"), nck = document.getElementById("nckRoot");
    if (typeof MutationObserver === "function") {
      var ownOnly = function (recs) { // true when the only things that changed are our own cards
        return recs.every(function (r) {
          var nodes = Array.prototype.slice.call(r.addedNodes).concat(Array.prototype.slice.call(r.removedNodes));
          return nodes.length > 0 && nodes.every(function (n) { return n.nodeType === 1 && n.classList.contains("nvt-card"); });
        });
      };
      if (grid) new MutationObserver(function (recs) { if (!ownOnly(recs)) mountDash(); }).observe(grid, { childList: true });
      if (nck) new MutationObserver(function (recs) { if (!ownOnly(recs)) mountNck(); }).observe(nck, { childList: true });
    }
    // The session arrives after the page has drawn, and nothing announces it: look again every couple of seconds
    // (only while the tab is visible), and whenever the student comes back to the tab.
    setInterval(function () { if (!document.hidden) tickCheck(); }, 2000);
    document.addEventListener("visibilitychange", tickCheck);
    window.addEventListener("focus", tickCheck);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
