/* NurseVault — load tools.js only when Ward Tools / OSCE / Care Plans are opened.
   app.js stays whole. These stubs are overwritten after tools.js loads. */
(function () {
  "use strict";
  var loading = null;
  var TOOLS_SRC = "tools.js?v=b7be222b";

  function loadTools() {
    if (window.__nvToolsReady) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = TOOLS_SRC;
      s.async = false;
      s.onload = function () {
        window.__nvToolsReady = true;
        resolve();
      };
      s.onerror = function () {
        loading = null;
        reject(new Error("Could not load tools.js"));
      };
      document.head.appendChild(s);
    });
    return loading;
  }

  function callReal(name, arg) {
    return loadTools().then(function () {
      var fn = window["__" + name] || window[name];
      // Avoid calling our own stub again
      if (typeof fn === "function" && fn !== stubs[name]) return fn(arg);
      fn = window[name];
      if (typeof fn === "function" && fn !== stubs[name]) return fn(arg);
    }).catch(function (e) {
      console.error(e);
      if (typeof showToast === "function") {
        showToast("Could not load that section. Check your connection and try again.");
      }
    });
  }

  var stubs = {
    openToolsPage: function (sub) { return callReal("openToolsPage", sub); },
    openOscePage: function (sub) { return callReal("openOscePage", sub); },
    openCareplanPage: function (sub) { return callReal("openCareplanPage", sub); },
    // app.js calls nvMaybeOnboard() whenever NCK Prep opens, but the real one lives in tools.js. Without this stub
    // it throws "not defined" (and cuts app start-up short) until tools.js has loaded. Same first check as the
    // real function, so people who finished onboarding never download tools.js just for this.
    nvMaybeOnboard: function () {
      try { if (localStorage.getItem("nv-onboarded")) return; } catch (e) { return; }
      return callReal("nvMaybeOnboard");
    }
  };

  window.openToolsPage = stubs.openToolsPage;
  window.openOscePage = stubs.openOscePage;
  window.openCareplanPage = stubs.openCareplanPage;
  window.nvMaybeOnboard = stubs.nvMaybeOnboard;

  // tools.js sets window.openToolsPage = real; also mirror under __ for the stub
  window.__nvLoadTools = loadTools;

  // Download tools.js quietly once the page has settled, so the first visit to those sections does not wait.
  window.addEventListener("load", function () {
    if (navigator.connection && navigator.connection.saveData) return;
    setTimeout(function () {
      var l = document.createElement("link");
      l.rel = "prefetch";
      l.as = "script";
      l.href = TOOLS_SRC;
      document.head.appendChild(l);
    }, 2500);
  });
})();
