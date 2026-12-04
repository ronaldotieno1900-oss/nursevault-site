/* NurseVault admin: CSP-safe event dispatcher.
   The page no longer uses inline onclick/onchange/oninput attributes (they need 'unsafe-inline').
   Buttons carry data-on-click / data-on-change / data-on-input="fnName(args)" instead, and this
   file runs them. It never uses eval or new Function: it parses a plain function call itself and
   only calls functions whose names start with "ab" or "px" and that already exist on window.
   Arguments allowed: quoted strings, numbers, true/false/null, this, this.value, Number(this.value),
   this.checked, event. Several calls may be separated by ';'. */
(function () {
  "use strict";

  // ---- helpers that used to be inline handler code ----
  function abTrimSlash(u) { return String(u || "").replace(/\/+$/, ""); }
  window.abOpenWorker = function (which, suffix) {
    var base = which === "explain" ? NCK_EXPLAIN_URL : which === "bank" ? NCK_BANK_API_URL : AUTH_URL;
    window.open(abTrimSlash(base) + (suffix || ""), "_blank", "noopener");
  };
  window.abGoHash = function (h) { location.hash = String(h || ""); };
  window.abStopClassify = function () { abState.clsStop = true; };

  // ---- parser ----
  var NAME_OK = /^(?:ab|px)[A-Za-z0-9_]*$/;

  function readString(s, i) {
    var q = s[i], out = "";
    i++;
    while (i < s.length) {
      var c = s[i];
      if (c === q) return { v: out, i: i + 1 };
      if (c === "\\") {
        var n = s[i + 1];
        if (n === "n") out += "\n";
        else if (n === "t") out += "\t";
        else if (n === "r") out += "\r";
        else if (n === "u") { out += String.fromCharCode(parseInt(s.substr(i + 2, 4), 16)); i += 4; }
        else if (n === "x") { out += String.fromCharCode(parseInt(s.substr(i + 2, 2), 16)); i += 2; }
        else out += n;
        i += 2;
        continue;
      }
      out += c; i++;
    }
    throw new Error("unterminated string");
  }

  // Returns { name, args:[{k:"lit",v}|{k:"this"}|{k:"value"}|{k:"checked"}|{k:"event"}] }
  // One call starting at index i. Returns { call: {name, args}, i: indexAfterCall }
  function parseCallAt(s, i0) {
    var rest0 = s.slice(i0);
    var m = /^(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/.exec(rest0);
    if (!m) throw new Error("not a function call");
    var name = m[1];
    if (!NAME_OK.test(name)) throw new Error("function not allowed: " + name);
    var i = i0 + m[0].length, args = [];
    function skip() { while (i < s.length && /\s/.test(s[i])) i++; }
    skip();
    if (s[i] === ")") { i++; }
    else {
      for (;;) {
        skip();
        var c = s[i], rest = s.slice(i), mm;
        if (c === "'" || c === '"') { var r = readString(s, i); args.push({ k: "lit", v: r.v }); i = r.i; }
        else if ((mm = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(rest))) { args.push({ k: "lit", v: Number(mm[0]) }); i += mm[0].length; }
        else if ((mm = /^(true|false|null|undefined)\b/.exec(rest))) { args.push({ k: "lit", v: mm[1] === "true" ? true : mm[1] === "false" ? false : mm[1] === "null" ? null : undefined }); i += mm[0].length; }
        else if ((mm = /^Number\(\s*this\.value\s*\)/.exec(rest))) { args.push({ k: "numvalue" }); i += mm[0].length; }
        else if ((mm = /^this\.(value|checked)\b/.exec(rest))) { args.push({ k: mm[1] }); i += mm[0].length; }
        else if ((mm = /^this\b/.exec(rest))) { args.push({ k: "this" }); i += mm[0].length; }
        else if ((mm = /^event\b/.exec(rest))) { args.push({ k: "event" }); i += mm[0].length; }
        else throw new Error("argument not allowed near: " + rest.slice(0, 20));
        skip();
        if (s[i] === ",") { i++; continue; }
        if (s[i] === ")") { i++; break; }
        throw new Error("unexpected character: " + s[i]);
      }
    }
    return { call: { name: name, args: args }, i: i };
  }

  // Returns { calls: [ {name, args}, ... ] }; calls may be separated by ;
  function parse(code) {
    var s = String(code || "").trim(), i = 0, calls = [];
    for (;;) {
      while (i < s.length && /[\s;]/.test(s[i])) i++;
      if (i >= s.length) break;
      var r = parseCallAt(s, i);
      calls.push(r.call); i = r.i;
      while (i < s.length && /\s/.test(s[i])) i++;
      if (i < s.length && s[i] !== ";") throw new Error("unexpected trailing code");
    }
    if (!calls.length) throw new Error("not a function call");
    return { calls: calls };
  }

  function run(code, el, ev) {
    var p;
    try { p = parse(code); } catch (e) { console.error("[admin] blocked handler:", code, e.message); return; }
    p.calls.forEach(function (c) {
      var fn = window[c.name];
      if (typeof fn !== "function") { console.error("[admin] unknown function:", c.name); return; }
      var args = c.args.map(function (a) {
        return a.k === "lit" ? a.v : a.k === "this" ? el : a.k === "value" ? el.value :
               a.k === "numvalue" ? Number(el.value) : a.k === "checked" ? el.checked : ev;
      });
      fn.apply(window, args);
    });
  }

  // ---- delegation: fire the handler on the target and each ancestor, like inline handlers bubble ----
  ["click", "change", "input"].forEach(function (type) {
    var attr = "data-on-" + type;
    document.addEventListener(type, function (ev) {
      for (var el = ev.target; el && el !== document; el = el.parentElement) {
        if (el.hasAttribute && el.hasAttribute(attr)) {
          run(el.getAttribute(attr), el, ev);
          if (ev.cancelBubble) break;
        }
      }
    });
  });

  window.__abParseHandler = parse; // exposed only so the handler syntax can be unit-tested
})();
