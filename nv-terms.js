/* Asks for agreement to the Terms: new Google accounts, and existing accounts with no record. */
(function () {
  var pending = null; // { google: response } or { existing: true }

  function close() {
    var g = document.getElementById("nvTermsGate");
    if (g) g.remove();
  }

  function show() {
    close();
    if (!pending) return;
    var google = !!pending.google;
    var g = document.createElement("div");
    g.id = "nvTermsGate";
    g.setAttribute("role", "dialog");
    g.setAttribute("aria-modal", "true");
    g.setAttribute("aria-labelledby", "nvTermsTitle");
    g.innerHTML = '<div class="nvt-card"><h2 id="nvTermsTitle">' + (google ? "One last step" : "Please accept our terms") + '</h2>' +
      '<p>' + (google ? "Accept the terms to create your account." : "Accept the terms to keep using your account.") + '</p>' +
      '<label class="nv-terms-row"><input type="checkbox" id="nvTermsBox"><span>I agree to the ' +
      '<a href="#" data-terms="terms">Terms of Service</a> and ' +
      '<a href="#" data-terms="privacy">Privacy Policy</a>.</span></label>' +
      '<p class="nvt-err" role="alert"></p>' +
      '<button type="button" class="btn-solid nvt-go" disabled>' + (google ? "Create my account" : "Continue") + '</button>' +
      '<button type="button" class="nvt-no">' + (google ? "Cancel" : "Log out") + '</button></div>';
    document.body.appendChild(g);
    var box = g.querySelector("input"), go = g.querySelector(".nvt-go"), err = g.querySelector(".nvt-err");
    box.addEventListener("change", function () { go.disabled = !box.checked; });
    g.querySelector(".nvt-no").addEventListener("click", function () {
      var wasGoogle = !!pending.google;
      pending = null;
      close();
      if (!wasGoogle) doLogout();
    });
    go.addEventListener("click", function () {
      if (!box.checked) return;
      if (google) {
        var response = pending.google;
        pending = null;
        close();
        handleGoogleCredential({ credential: response.credential, acceptTerms: true });
        return;
      }
      go.disabled = true;
      nvAuthFetch(AUTH_URL + "/accept-terms", { method: "POST", body: JSON.stringify({ acceptTerms: true }) })
        .then(function (r) { if (!r.ok) throw 0; pending = null; close(); })
        .catch(function () { err.textContent = "Could not save. Check your connection and try again."; go.disabled = false; });
    });
    box.focus();
  }

  window.nvTermsGoogle = function (response) { pending = { google: response }; show(); };
  window.nvTermsCheck = function (data) {
    if (data.termsAccepted === false) { pending = { existing: true }; show(); }
    else if (data.termsAccepted === true) { pending = null; close(); }
  };
  window.nvTermsClose = function () { if (pending && pending.existing) { pending = null; close(); } };
  // Terms and Privacy open on top, so the person does not lose their place.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-terms]");
    if (!a) return;
    e.preventDefault();
    openLegal(a.getAttribute("data-terms"));
  });
})();
