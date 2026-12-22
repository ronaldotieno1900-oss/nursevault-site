/* NurseVault: CSP-safe event handlers.
   The site no longer uses inline onclick/onchange/... attributes (they need 'unsafe-inline' in the
   Content-Security-Policy). The same handler text now lives in data-on-click / data-on-change / ...
   attributes and this file runs it, WITHOUT eval or new Function:
     1. Handler text that is a plain call (addToCart(7), CP.rsSet(2,'note',this.value),
        event.stopPropagation(); openNotify('a','b')) is parsed by a small parser and only calls
        functions that exist; arguments are literals, this, this.value, this.checked, event, JSON.
     2. The few handlers that are real code (e.g. closeAccountModal();location.hash='#/tools') were
        compiled ahead of time into the COMPILED table below, keyed by their exact text.
   Listeners are attached to the element itself (like an inline handler), so stopPropagation,
   bubbling order and "this" behave exactly as before. */
(function () {
  "use strict";

    var COMPILED = {
    "CP.addRule(document.getElementById('cpAddSel').value)": function (event) { CP.addRule(document.getElementById('cpAddSel').value) },
    "NCK.mock.name=this.value;mxRefreshStart()": function (event) { NCK.mock.name=this.value;mxRefreshStart() },
    "OB.exam='';obNext()": function (event) { OB.exam='';obNext() },
    "OB.exam=this.value": function (event) { OB.exam=this.value },
    "OSCE_COACH.circuitSummary=null;renderOsce()": function (event) { OSCE_COACH.circuitSummary=null;renderOsce() },
    "closeAccountModal();location.hash='#/careplan'": function (event) { closeAccountModal();location.hash='#/careplan' },
    "closeAccountModal();location.hash='#/drug-cards'": function (event) { closeAccountModal();location.hash='#/drug-cards' },
    "closeAccountModal();location.hash='#/nck-prep'": function (event) { closeAccountModal();location.hash='#/nck-prep' },
    "closeAccountModal();location.hash='#/osce'": function (event) { closeAccountModal();location.hash='#/osce' },
    "closeAccountModal();location.hash='#/tools'": function (event) { closeAccountModal();location.hash='#/tools' },
    "document.documentElement.requestFullscreen().catch(()=>{})": function (event) { document.documentElement.requestFullscreen().catch(()=>{}) },
    "document.getElementById('fx-support').scrollIntoView({behavior:'smooth',block:'start'})": function (event) { document.getElementById('fx-support').scrollIntoView({behavior:'smooth',block:'start'}) },
    "document.getElementById('notify-modal').close()": function (event) { document.getElementById('notify-modal').close() },
    "if(event.target===this)closeAccountModal()": function (event) { if(event.target===this)closeAccountModal() },
    "if(event.target===this)closeLegal()": function (event) { if(event.target===this)closeLegal() },
    "if(event.target===this)closePreview()": function (event) { if(event.target===this)closePreview() },
    "if(event.target===this)closeSearch()": function (event) { if(event.target===this)closeSearch() },
    "location.hash='#/careplan'": function (event) { location.hash='#/careplan' },
    "location.hash='#/drug-cards'": function (event) { location.hash='#/drug-cards' },
    "location.hash='#/nck-prep'": function (event) { location.hash='#/nck-prep' },
    "location.hash='#/osce'": function (event) { location.hash='#/osce' },
    "location.hash='#/tools'": function (event) { location.hash='#/tools' },
    "nckDDPick(this.dataset.v)": function (event) { nckDDPick(this.dataset.v) },
    "osceCoachSpeak(OSCE_COACH.transcript.filter(function(t){return t.role==='tutor'}).slice(-1)[0].content)": function (event) { osceCoachSpeak(OSCE_COACH.transcript.filter(function(t){return t.role==='tutor'}).slice(-1)[0].content) },
    "this.parentElement.remove()": function (event) { this.parentElement.remove() },
    "this.remove();": function (event) { this.remove(); },
    "this.style.display='block';var m=this.parentElement.querySelector('.dc-mini-sample');if(m)m.style.display='none';": function (event) { this.style.display='block';var m=this.parentElement.querySelector('.dc-mini-sample');if(m)m.style.display='none'; }
  };
    // Names handler text may call. Anything not listed here is refused (no window[...] lookup).
  function ROOT(n) {
    switch (n) {
      case "CP": return typeof CP !== "undefined" ? CP : undefined;
      case "accessSubscriberContent": return typeof accessSubscriberContent !== "undefined" ? accessSubscriberContent : undefined;
      case "accountModalKeydown": return typeof accountModalKeydown !== "undefined" ? accountModalKeydown : undefined;
      case "accountTabKeydown": return typeof accountTabKeydown !== "undefined" ? accountTabKeydown : undefined;
      case "addToCart": return typeof addToCart !== "undefined" ? addToCart : undefined;
      case "changeQty": return typeof changeQty !== "undefined" ? changeQty : undefined;
      case "checkout": return typeof checkout !== "undefined" ? checkout : undefined;
      case "closeAccountModal": return typeof closeAccountModal !== "undefined" ? closeAccountModal : undefined;
      case "closeCheckout": return typeof closeCheckout !== "undefined" ? closeCheckout : undefined;
      case "closeLegal": return typeof closeLegal !== "undefined" ? closeLegal : undefined;
      case "closePreview": return typeof closePreview !== "undefined" ? closePreview : undefined;
      case "closeSearch": return typeof closeSearch !== "undefined" ? closeSearch : undefined;
      case "closeSuccess": return typeof closeSuccess !== "undefined" ? closeSuccess : undefined;
      case "confirmDeleteAccount": return typeof confirmDeleteAccount !== "undefined" ? confirmDeleteAccount : undefined;
      case "continueStudying": return typeof continueStudying !== "undefined" ? continueStudying : undefined;
      case "cycleTheme": return typeof cycleTheme !== "undefined" ? cycleTheme : undefined;
      case "setThemeMode": return typeof setThemeMode !== "undefined" ? setThemeMode : undefined;
      case "nvQotdPick": return typeof nvQotdPick !== "undefined" ? nvQotdPick : undefined;
      case "nvQotdCadre": return typeof nvQotdCadre !== "undefined" ? nvQotdCadre : undefined;
      case "nvQotdRetry": return typeof nvQotdRetry !== "undefined" ? nvQotdRetry : undefined;
      case "nvQotdShare": return typeof nvQotdShare !== "undefined" ? nvQotdShare : undefined;
      case "nvQotdTab": return typeof nvQotdTab !== "undefined" ? nvQotdTab : undefined;
      case "nvTrialStart": return typeof nvTrialStart !== "undefined" ? nvTrialStart : undefined;
      case "nvTrialSignup": return typeof nvTrialSignup !== "undefined" ? nvTrialSignup : undefined;
      case "nvTrialVerify": return typeof nvTrialVerify !== "undefined" ? nvTrialVerify : undefined;
      case "nvTrialPlans": return typeof nvTrialPlans !== "undefined" ? nvTrialPlans : undefined;
      case "obTrialStart": return typeof obTrialStart !== "undefined" ? obTrialStart : undefined;
      case "obTrialSignup": return typeof obTrialSignup !== "undefined" ? obTrialSignup : undefined;
      case "obTrialVerify": return typeof obTrialVerify !== "undefined" ? obTrialVerify : undefined;
      case "obDone": return typeof obDone !== "undefined" ? obDone : undefined;
      case "dashContinueStudy": return typeof dashContinueStudy !== "undefined" ? dashContinueStudy : undefined;
      case "dashContinueStudyFromPage": return typeof dashContinueStudyFromPage !== "undefined" ? dashContinueStudyFromPage : undefined;
      case "dcOnSubsToggle": return typeof dcOnSubsToggle !== "undefined" ? dcOnSubsToggle : undefined;
      case "dismissPwaBanner": return typeof dismissPwaBanner !== "undefined" ? dismissPwaBanner : undefined;
      case "dismissWelcome": return typeof dismissWelcome !== "undefined" ? dismissWelcome : undefined;
      case "doForgotPassword": return typeof doForgotPassword !== "undefined" ? doForgotPassword : undefined;
      case "doLogin": return typeof doLogin !== "undefined" ? doLogin : undefined;
      case "doLogout": return typeof doLogout !== "undefined" ? doLogout : undefined;
      case "doResetPassword": return typeof doResetPassword !== "undefined" ? doResetPassword : undefined;
      case "doSignup": return typeof doSignup !== "undefined" ? doSignup : undefined;
      case "emailDownloads": return typeof emailDownloads !== "undefined" ? emailDownloads : undefined;
      case "goToSection": return typeof goToSection !== "undefined" ? goToSection : undefined;
      case "initAppleSignIn": return typeof initAppleSignIn !== "undefined" ? initAppleSignIn : undefined;
      case "initGoogleSignIn": return typeof initGoogleSignIn !== "undefined" ? initGoogleSignIn : undefined;
      case "mxAckAlert": return typeof mxAckAlert !== "undefined" ? mxAckAlert : undefined;
      case "mxBackToExam": return typeof mxBackToExam !== "undefined" ? mxBackToExam : undefined;
      case "mxCalc": return typeof mxCalc !== "undefined" ? mxCalc : undefined;
      case "mxCalcToggle": return typeof mxCalcToggle !== "undefined" ? mxCalcToggle : undefined;
      case "mxCamTest": return typeof mxCamTest !== "undefined" ? mxCamTest : undefined;
      case "mxClear": return typeof mxClear !== "undefined" ? mxClear : undefined;
      case "mxEnd": return typeof mxEnd !== "undefined" ? mxEnd : undefined;
      case "mxFlag": return typeof mxFlag !== "undefined" ? mxFlag : undefined;
      case "mxGo": return typeof mxGo !== "undefined" ? mxGo : undefined;
      case "mxJump": return typeof mxJump !== "undefined" ? mxJump : undefined;
      case "mxPreset": return typeof mxPreset !== "undefined" ? mxPreset : undefined;
      case "mxStep": return typeof mxStep !== "undefined" ? mxStep : undefined;
      case "mxSubmitFinal": return typeof mxSubmitFinal !== "undefined" ? mxSubmitFinal : undefined;
      case "nckAddEvent": return typeof nckAddEvent !== "undefined" ? nckAddEvent : undefined;
      case "nckAskPanel": return typeof nckAskPanel !== "undefined" ? nckAskPanel : undefined;
      case "nckClearPlan": return typeof nckClearPlan !== "undefined" ? nckClearPlan : undefined;
      case "nckCloseSubject": return typeof nckCloseSubject !== "undefined" ? nckCloseSubject : undefined;
      case "nckDDActive": return typeof nckDDActive !== "undefined" ? nckDDActive : undefined;
      case "nckDDKey": return typeof nckDDKey !== "undefined" ? nckDDKey : undefined;
      case "nckDDToggle": return typeof nckDDToggle !== "undefined" ? nckDDToggle : undefined;
      case "nckDelEvent": return typeof nckDelEvent !== "undefined" ? nckDelEvent : undefined;
      case "nckDownloadIcs": return typeof nckDownloadIcs !== "undefined" ? nckDownloadIcs : undefined;
      case "nckEnableNotifications": return typeof nckEnableNotifications !== "undefined" ? nckEnableNotifications : undefined;
      case "nckExit": return typeof nckExit !== "undefined" ? nckExit : undefined;
      case "nckExplain": return typeof nckExplain !== "undefined" ? nckExplain : undefined;
      case "nckExportProgress": return typeof nckExportProgress !== "undefined" ? nckExportProgress : undefined;
      case "nckFinish": return typeof nckFinish !== "undefined" ? nckFinish : undefined;
      case "nckFlag": return typeof nckFlag !== "undefined" ? nckFlag : undefined;
      case "nckGeneratePlan": return typeof nckGeneratePlan !== "undefined" ? nckGeneratePlan : undefined;
      case "nckGo": return typeof nckGo !== "undefined" ? nckGo : undefined;
      case "nckLeave": return typeof nckLeave !== "undefined" ? nckLeave : undefined;
      case "nckLoadExternalBank": return typeof nckLoadExternalBank !== "undefined" ? nckLoadExternalBank : undefined;
      case "nckLvClear": return typeof nckLvClear !== "undefined" ? nckLvClear : undefined;
      case "nckLvCount": return typeof nckLvCount !== "undefined" ? nckLvCount : undefined;
      case "nckLvToggle": return typeof nckLvToggle !== "undefined" ? nckLvToggle : undefined;
      case "nckMockSet": return typeof nckMockSet !== "undefined" ? nckMockSet : undefined;
      case "nckNext": return typeof nckNext !== "undefined" ? nckNext : undefined;
      case "nckOpenSubject": return typeof nckOpenSubject !== "undefined" ? nckOpenSubject : undefined;
      case "nckPick": return typeof nckPick !== "undefined" ? nckPick : undefined;
      case "nckPlanTaskAction": return typeof nckPlanTaskAction !== "undefined" ? nckPlanTaskAction : undefined;
      case "nckPrev": return typeof nckPrev !== "undefined" ? nckPrev : undefined;
      case "nckPrintPlan": return typeof nckPrintPlan !== "undefined" ? nckPrintPlan : undefined;
      case "nckResetProgress": return typeof nckResetProgress !== "undefined" ? nckResetProgress : undefined;
      case "nckRetryWrong": return typeof nckRetryWrong !== "undefined" ? nckRetryWrong : undefined;
      case "nckSetCadre": return typeof nckSetCadre !== "undefined" ? nckSetCadre : undefined;
      case "nckSetFilter": return typeof nckSetFilter !== "undefined" ? nckSetFilter : undefined;
      case "nckSetGoalTarget": return typeof nckSetGoalTarget !== "undefined" ? nckSetGoalTarget : undefined;
      case "nckSpeakFromEl": return typeof nckSpeakFromEl !== "undefined" ? nckSpeakFromEl : undefined;
      case "nckStartAllUnits": return typeof nckStartAllUnits !== "undefined" ? nckStartAllUnits : undefined;
      case "nckStartByLevel": return typeof nckStartByLevel !== "undefined" ? nckStartByLevel : undefined;
      case "nckStartDiagnostic": return typeof nckStartDiagnostic !== "undefined" ? nckStartDiagnostic : undefined;
      case "nckStartMissed": return typeof nckStartMissed !== "undefined" ? nckStartMissed : undefined;
      case "nckStartMix": return typeof nckStartMix !== "undefined" ? nckStartMix : undefined;
      case "nckStartMock": return typeof nckStartMock !== "undefined" ? nckStartMock : undefined;
      case "nckStartRecommended": return typeof nckStartRecommended !== "undefined" ? nckStartRecommended : undefined;
      case "nckStartReview": return typeof nckStartReview !== "undefined" ? nckStartReview : undefined;
      case "nckStartSet": return typeof nckStartSet !== "undefined" ? nckStartSet : undefined;
      case "nckStartWeak": return typeof nckStartWeak !== "undefined" ? nckStartWeak : undefined;
      case "nckSubmit": return typeof nckSubmit !== "undefined" ? nckSubmit : undefined;
      case "nckSubmitAnswer": return typeof nckSubmitAnswer !== "undefined" ? nckSubmitAnswer : undefined;
      case "nckToggleCadreChooser": return typeof nckToggleCadreChooser !== "undefined" ? nckToggleCadreChooser : undefined;
      case "nvDeleteReview": return typeof nvDeleteReview !== "undefined" ? nvDeleteReview : undefined;
      case "nvPromptName": return typeof nvPromptName !== "undefined" ? nvPromptName : undefined;
      case "nvReviewClose": return typeof nvReviewClose !== "undefined" ? nvReviewClose : undefined;
      case "nvReviewCount": return typeof nvReviewCount !== "undefined" ? nvReviewCount : undefined;
      case "nvReviewOpen": return typeof nvReviewOpen !== "undefined" ? nvReviewOpen : undefined;
      case "nvReviewPick": return typeof nvReviewPick !== "undefined" ? nvReviewPick : undefined;
      case "nvSubmitReview": return typeof nvSubmitReview !== "undefined" ? nvSubmitReview : undefined;
      case "obBack": return typeof obBack !== "undefined" ? obBack : undefined;
      case "obNext": return typeof obNext !== "undefined" ? obNext : undefined;
      case "obPick": return typeof obPick !== "undefined" ? obPick : undefined;
      case "obSkip": return typeof obSkip !== "undefined" ? obSkip : undefined;
      case "onNckCadreChange": return typeof onNckCadreChange !== "undefined" ? onNckCadreChange : undefined;
      case "onNckSubjectChange": return typeof onNckSubjectChange !== "undefined" ? onNckSubjectChange : undefined;
      case "openAccountModal": return typeof openAccountModal !== "undefined" ? openAccountModal : undefined;
      case "openDrugSystem": return typeof openDrugSystem !== "undefined" ? openDrugSystem : undefined;
      case "openLegal": return typeof openLegal !== "undefined" ? openLegal : undefined;
      case "openNotify": return typeof openNotify !== "undefined" ? openNotify : undefined;
      case "openSamplePreview": return typeof openSamplePreview !== "undefined" ? openSamplePreview : undefined;
      case "openSearch": return typeof openSearch !== "undefined" ? openSearch : undefined;
      case "osceCircuitCancel": return typeof osceCircuitCancel !== "undefined" ? osceCircuitCancel : undefined;
      case "osceCircuitNext": return typeof osceCircuitNext !== "undefined" ? osceCircuitNext : undefined;
      case "osceCloseTrainer": return typeof osceCloseTrainer !== "undefined" ? osceCloseTrainer : undefined;
      case "osceCoachApplyTicks": return typeof osceCoachApplyTicks !== "undefined" ? osceCoachApplyTicks : undefined;
      case "osceCoachClose": return typeof osceCoachClose !== "undefined" ? osceCoachClose : undefined;
      case "osceCoachDebrief": return typeof osceCoachDebrief !== "undefined" ? osceCoachDebrief : undefined;
      case "osceCoachListenToggle": return typeof osceCoachListenToggle !== "undefined" ? osceCoachListenToggle : undefined;
      case "osceCoachScore": return typeof osceCoachScore !== "undefined" ? osceCoachScore : undefined;
      case "osceCoachSend": return typeof osceCoachSend !== "undefined" ? osceCoachSend : undefined;
      case "osceCoachStart": return typeof osceCoachStart !== "undefined" ? osceCoachStart : undefined;
      case "osceOpenTrainer": return typeof osceOpenTrainer !== "undefined" ? osceOpenTrainer : undefined;
      case "oscePickCat": return typeof oscePickCat !== "undefined" ? oscePickCat : undefined;
      case "osceReset": return typeof osceReset !== "undefined" ? osceReset : undefined;
      case "osceResetAll": return typeof osceResetAll !== "undefined" ? osceResetAll : undefined;
      case "osceStartCircuit": return typeof osceStartCircuit !== "undefined" ? osceStartCircuit : undefined;
      case "osceStartWeakCircuit": return typeof osceStartWeakCircuit !== "undefined" ? osceStartWeakCircuit : undefined;
      case "osceToggle": return typeof osceToggle !== "undefined" ? osceToggle : undefined;
      case "osceTogglePortfolio": return typeof osceTogglePortfolio !== "undefined" ? osceTogglePortfolio : undefined;
      case "osceToggleStation": return typeof osceToggleStation !== "undefined" ? osceToggleStation : undefined;
      case "osceTrainerBack": return typeof osceTrainerBack !== "undefined" ? osceTrainerBack : undefined;
      case "osceTrainerNext": return typeof osceTrainerNext !== "undefined" ? osceTrainerNext : undefined;
      case "print": return typeof print !== "undefined" ? print : undefined;
      case "removeFromCart": return typeof removeFromCart !== "undefined" ? removeFromCart : undefined;
      case "renderProducts": return typeof renderProducts !== "undefined" ? renderProducts : undefined;
      case "resendDownloads": return typeof resendDownloads !== "undefined" ? resendDownloads : undefined;
      case "resendVerification": return typeof resendVerification !== "undefined" ? resendVerification : undefined;
      case "runSearch": return typeof runSearch !== "undefined" ? runSearch : undefined;
      case "saveEmailPrefs": return typeof saveEmailPrefs !== "undefined" ? saveEmailPrefs : undefined;
      case "saveProfileName": return typeof saveProfileName !== "undefined" ? saveProfileName : undefined;
      case "selectSidebarCat": return typeof selectSidebarCat !== "undefined" ? selectSidebarCat : undefined;
      case "setCatalogFilter": return typeof setCatalogFilter !== "undefined" ? setCatalogFilter : undefined;
      case "setCatalogSort": return typeof setCatalogSort !== "undefined" ? setCatalogSort : undefined;
      case "showLegal": return typeof showLegal !== "undefined" ? showLegal : undefined;
      case "startAppleSignIn": return typeof startAppleSignIn !== "undefined" ? startAppleSignIn : undefined;
      case "startPayment": return typeof startPayment !== "undefined" ? startPayment : undefined;
      case "startSubscription": return typeof startSubscription !== "undefined" ? startSubscription : undefined;
      case "submitNotify": return typeof submitNotify !== "undefined" ? submitNotify : undefined;
      case "switchAccountTab": return typeof switchAccountTab !== "undefined" ? switchAccountTab : undefined;
      case "toggleAccountPassword": return typeof toggleAccountPassword !== "undefined" ? toggleAccountPassword : undefined;
      case "toggleCart": return typeof toggleCart !== "undefined" ? toggleCart : undefined;
      case "toggleCategories": return typeof toggleCategories !== "undefined" ? toggleCategories : undefined;
      case "toggleDeletePanel": return typeof toggleDeletePanel !== "undefined" ? toggleDeletePanel : undefined;
      case "toggleExpand": return typeof toggleExpand !== "undefined" ? toggleExpand : undefined;
      case "toggleSupport": return typeof toggleSupport !== "undefined" ? toggleSupport : undefined;
      case "wtRun": return typeof wtRun !== "undefined" ? wtRun : undefined;
      case "wtSelect": return typeof wtSelect !== "undefined" ? wtSelect : undefined;
      case "wtSetCat": return typeof wtSetCat !== "undefined" ? wtSetCat : undefined;
      case "wtSetQuery": return typeof wtSetQuery !== "undefined" ? wtSetQuery : undefined;
      case "wtTabKey": return typeof wtTabKey !== "undefined" ? wtTabKey : undefined;
      case "wtToggleCategory": return typeof wtToggleCategory !== "undefined" ? wtToggleCategory : undefined;
      default: return undefined;
    }
  }


  // ------------------------------------------------------------------ parser
  function readString(s, i) {
    var q = s[i], out = ""; i++;
    while (i < s.length) {
      var c = s[i];
      if (c === q) return { v: out, i: i + 1 };
      if (c === "\\") {
        var n = s[i + 1];
        if (n === "n") out += "\n"; else if (n === "t") out += "\t"; else if (n === "r") out += "\r";
        else if (n === "u") { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 4; }
        else if (n === "x") { out += String.fromCharCode(parseInt(s.substr(i + 2, 2), 16)); i += 2; }
        else out += n;
        i += 2; continue;
      }
      out += c; i++;
    }
    throw new Error("unterminated string");
  }

  // Reads a balanced {...} or [...] (JSON) starting at s[i]; returns { v, i }.
  function readJson(s, i) {
    var open = s[i], close = open === "{" ? "}" : "]", depth = 0, j = i;
    for (; j < s.length; j++) {
      var c = s[j];
      if (c === '"') { j++; while (j < s.length && s[j] !== '"') { if (s[j] === "\\") j++; j++; } }
      else if (c === open) depth++;
      else if (c === close) { depth--; if (depth === 0) { j++; break; } }
    }
    if (depth !== 0) throw new Error("unbalanced JSON argument");
    return { v: JSON.parse(s.slice(i, j)), i: j };
  }

  function skipWs(s, i) { while (i < s.length && /\s/.test(s[i])) i++; return i; }

  // Parses one argument at s[i]; returns { a: {k,v}, i }.
  function parseArg(s, i) {
    var c = s[i], rest = s.slice(i), m;
    if (c === "'" || c === '"') { var r = readString(s, i); return { a: { k: "lit", v: r.v }, i: r.i }; }
    if (c === "{" || c === "[") { var j = readJson(s, i); return { a: { k: "lit", v: j.v }, i: j.i }; }
    if ((m = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(rest))) return { a: { k: "lit", v: Number(m[0]) }, i: i + m[0].length };
    if ((m = /^(true|false|null|undefined)\b/.exec(rest))) return { a: { k: "lit", v: m[1] === "true" ? true : m[1] === "false" ? false : m[1] === "null" ? null : undefined }, i: i + m[0].length };
    if ((m = /^Number\(\s*this\.value\s*\)/.exec(rest))) return { a: { k: "numvalue" }, i: i + m[0].length };
    if ((m = /^this\.(value|checked|open)\b/.exec(rest))) return { a: { k: m[1] }, i: i + m[0].length };
    if ((m = /^this\b/.exec(rest))) return { a: { k: "this" }, i: i + m[0].length };
    if ((m = /^event\b/.exec(rest))) return { a: { k: "event" }, i: i + m[0].length };
    throw new Error("argument not allowed near: " + rest.slice(0, 24));
  }

  // One statement at s[i]. Returns { st, i }.
  function parseStatement(s, i) {
    var rest = s.slice(i), m;
    if ((m = /^return\b\s*(true|false)?/.exec(rest))) return { st: { k: "ret", v: m[1] }, i: i + m[0].length };
    if ((m = /^event\.(stopPropagation|preventDefault|stopImmediatePropagation)\(\s*\)/.exec(rest))) return { st: { k: "ev", m: m[1] }, i: i + m[0].length };
    // if(event.key==='Enter'||event.key===' '){ ...statements... }
    if ((m = /^if\s*\(\s*((?:event\.key\s*===\s*'[^']*'\s*\|\|\s*)*event\.key\s*===\s*'[^']*')\s*\)\s*\{/.exec(rest))) {
      var keys = m[1].match(/'([^']*)'/g).map(function (x) { return x.slice(1, -1); });
      var body = parseStatements(s, i + m[0].length, "}");
      return { st: { k: "ifkey", keys: keys, body: body.list }, i: body.i };
    }
    // call: dotted.path(args)
    m = /^(?:window\.)?([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(/.exec(rest);
    if (!m) throw new Error("not a call");
    var path = m[1].split("."), j = i + m[0].length, args = [];
    // Calls on the element, the document or the event are real code, not "call a named function":
    // they are compiled ahead of time (see COMPILED) instead of being parsed here.
    if (/^(this|document|event|location|navigator|history|screen)$/.test(path[0])) throw new Error("not a named-function call: " + path[0]);
    j = skipWs(s, j);
    if (s[j] === ")") j++;
    else for (;;) {
      j = skipWs(s, j);
      var r = parseArg(s, j); args.push(r.a); j = skipWs(s, r.i);
      if (s[j] === ",") { j++; continue; }
      if (s[j] === ")") { j++; break; }
      throw new Error("unexpected character: " + s[j]);
    }
    return { st: { k: "call", path: path, args: args }, i: j };
  }

  // Statements separated by ';' until end of text, or until the closing char (for if-blocks).
  function parseStatements(s, i, closer) {
    var list = [];
    for (;;) {
      while (i < s.length && /[\s;]/.test(s[i])) i++;
      if (closer && s[i] === closer) { i++; break; }
      if (i >= s.length) { if (closer) throw new Error("missing }"); break; }
      var r = parseStatement(s, i); list.push(r.st); i = r.i;
      while (i < s.length && /\s/.test(s[i])) i++;
      if (i < s.length && s[i] !== ";" && !(closer && s[i] === closer)) throw new Error("unexpected trailing code near: " + s.slice(i, i + 20));
    }
    return { list: list, i: i };
  }

  var CACHE = Object.create(null);
  function parse(text) {
    var c = CACHE[text];
    if (c) return c;
    var r = parseStatements(String(text), 0, null).list;
    if (!r.length) throw new Error("empty handler");
    return (CACHE[text] = r);
  }

  // ------------------------------------------------------------------ running
  function resolvePath(path) {
    var obj = ROOT(path[0]), parent = null;
    for (var i = 1; i < path.length && obj != null; i++) { parent = obj; obj = obj[path[i]]; }
    return { fn: obj, self: path.length > 1 ? parent : window };
  }

  // returns "stop" when a statement asked to stop (return false)
  function exec(list, el, ev, state) {
    for (var n = 0; n < list.length; n++) {
      var st = list[n];
      if (st.k === "ret") { if (st.v === "false") state.prevent = true; return "stop"; }   // like an inline handler: only "return false" cancels the default action
      if (st.k === "ev") { ev[st.m](); continue; }
      if (st.k === "ifkey") { if (ev && st.keys.indexOf(ev.key) !== -1 && exec(st.body, el, ev, state) === "stop") return "stop"; continue; }
      var r = resolvePath(st.path);
      if (typeof r.fn !== "function") {
        if (document.readyState !== "complete" && !state.retried) { state.retried = true; window.addEventListener("load", function () { runHandler(state.type, el, ev); }); }
        else console.error("[nv] handler function not found:", st.path.join("."));
        continue;
      }
      var args = st.args.map(function (a) {
        return a.k === "lit" ? a.v : a.k === "this" ? el : a.k === "value" ? el.value :
               a.k === "numvalue" ? Number(el.value) : a.k === "checked" ? el.checked : a.k === "open" ? el.open : ev;
      });
      var out = r.fn.apply(r.self, args);
      if (out === false) state.prevent = true;
    }
  }

  function runHandler(type, el, ev) {
    var text = el.getAttribute("data-on-" + type);
    if (text == null) return;
    var state = { prevent: false, type: type };
    var compiled = COMPILED[text];
    try {
      if (compiled) { if (compiled.call(el, ev) === false) state.prevent = true; }
      else exec(parse(text), el, ev, state);
    } catch (e) {
      console.error("[nv] handler failed:", text.slice(0, 120), e);
    }
    if (state.prevent && ev && ev.cancelable) ev.preventDefault();
  }

  // ------------------------------------------------------------------ wiring (nothing is scanned or observed)
  // A capture listener on the document sees every event before it reaches its target (even el.click() called
  // from code) and attaches the handler to the data-on-* elements on that event's path just in time. Nothing
  // is scanned or wired while the page is built or re-rendered, so drawing a long list costs the same as with
  // plain HTML. The handler still lives on the element itself, so stopPropagation and ordering behave as before.
  var wired = new WeakMap();
  function wire(el, type) {
    var done = wired.get(el);
    if (!done) { done = {}; wired.set(el, done); }
    if (done[type]) return;
    done[type] = true;
    el.addEventListener(type, function (ev) { runHandler(type, el, ev); });
  }
  ["click", "keydown", "change", "input", "submit", "mousemove"].forEach(function (type) {
    var attr = "data-on-" + type;
    document.addEventListener(type, function (ev) {
      for (var el = ev.target; el && el.nodeType === 1; el = el.parentElement) {
        if (el.hasAttribute(attr)) wire(el, type);
      }
    }, true);
  });

  /* Accessibility: activate data-on-click with Enter/Space when the element is
     focused and is not a native control that already handles those keys.
     Real <button>/<a> still get a native click; this covers role="button" divs etc. */
  document.addEventListener("keydown", function (ev) {
    var key = ev.key;
    if (key !== "Enter" && key !== " ") return;
    var el = ev.target;
    if (!el || el.nodeType !== 1) return;
    if (!el.hasAttribute("data-on-click")) return;
    var tag = (el.tagName || "").toLowerCase();
    if (tag === "button" || tag === "a" || tag === "summary") return;
    if (tag === "input" || tag === "textarea" || tag === "select" || tag === "option") return;
    if (el.isContentEditable) return;
    // Prefer an explicit data-on-keydown if present
    if (el.hasAttribute("data-on-keydown")) return;
    ev.preventDefault();
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
  }, true);
  // these events do not bubble, so run them straight from the capture phase
  ["toggle", "load", "error"].forEach(function (type) {
    var attr = "data-on-" + type;
    document.addEventListener(type, function (ev) {
      var el = ev.target;
      if (el && el.nodeType === 1 && el.hasAttribute(attr)) runHandler(type, el, ev);
    }, true);
  });

  // exposed only so the handler syntax can be tested
  window.__nvParse = parse;
  window.__nvRoot = ROOT;
  window.__nvHandled = function (t) { if (COMPILED[t]) return true; try { parse(t); return true; } catch (e) { return false; } };
})();
