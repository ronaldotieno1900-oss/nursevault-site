/* NurseVault study plan: dated sessions, tick-off progress, and a dashboard card.
   Loads after app.js and replaces its study plan screen. */
(function () {
  "use strict";
  if (typeof nckPlanFor !== "function") return;

  var OFFSETS = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  var esc = function (s) { return nckEsc(s); };
  var ymd = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var today = function () { return ymd(new Date()); };
  var at = function (ymd) { return new Date(ymd + "T00:00:00"); };
  var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var nice = function (ymd) { return at(ymd).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); };

  function session(type, label, detail, subject) { return { type: type, label: label, detail: detail, subject: subject || "" }; }

  window.nckBuildPlan = function (examDate, minutes, daysPerWeek) {
    var exam = at(examDate), start = at(today());
    var daysLeft = Math.round((exam - start) / 864e5);
    if (isNaN(daysLeft) || daysLeft < 1) return null;
    var weeks = Math.ceil(daysLeft / 7);
    var weak = nckWeakTopics(NCK.cadre, 4);
    var all = nckSubjects(NCK.cadre);
    /* weak subjects first, then every other subject, so the whole syllabus gets a turn */
    var queue = weak.concat(all.filter(function (s) { return weak.indexOf(s) < 0; }));
    var n = Math.max(10, Math.min(100, Math.round(minutes / 1.5)));
    var next = 0;
    function subjectSession() {
      if (!queue.length) return session("mixed", "Mixed practice", n + " questions across all subjects");
      var s = queue[next++ % queue.length];
      return session("subject", s, n + " questions" + (weak.indexOf(s) >= 0 ? " \u00b7 one of your weaker subjects" : ""), s);
    }
    var out = [];
    for (var w = 0; w < weeks; w++) {
      var from = addDays(start, w * 7);
      var span = Math.min(7, daysLeft - w * 7);
      var offsets = OFFSETS[daysPerWeek].filter(function (o) { return o < span; });
      var left = weeks - w;
      var phase = left === 1 ? "Final week" : left === 2 ? "Exam practice" : w === 0 ? "Getting started" : "Covering subjects";
      var tasks = offsets.map(function (o, i) {
        var t, last = i === offsets.length - 1;
        if (left === 1) {
          t = i === 0 ? session("mock", "Timed mock exam", "Sit it like the real paper")
            : last ? session("review", "Light review, then rest", "Go over missed questions. Sleep early.")
            : i % 2 ? session("review", "Review missed questions", "Read every explanation")
            : session("weak", "Weak topics", n + " questions");
        } else if (left === 2) {
          t = last ? session("mock", "Timed mock exam", "Practise your timing")
            : i % 2 ? session("weak", "Weak topics", n + " questions")
            : session("mixed", "Mixed practice", n + " questions across all subjects");
        } else if (w === 0 && i === 0) {
          t = session("diagnostic", "Quick check", "Find the subjects you need most");
        } else if (last && offsets.length > 2) {
          t = session("review", "Weekly review", "Go back over what you missed");
        } else {
          t = subjectSession();
        }
        t.date = ymd(addDays(from, o));
        t.id = t.date + ":" + i;
        return t;
      });
      out.push({ index: w + 1, start: ymd(from), end: ymd(addDays(from, span - 1)), phase: phase, studyDays: tasks.length, minutesPerDay: minutes, qPerDay: n, tasks: tasks });
    }
    return { v: 2, examDate: examDate, minutes: minutes, daysPerWeek: daysPerWeek, daysLeft: daysLeft, weeks: out, focus: weak, done: {}, generatedAt: Date.now(), cadre: NCK.cadre };
  };

  /* Plans saved by the old screen have no dates per session: rebuild them from the same settings. */
  function current() {
    var p = nckPlanFor(NCK.cadre);
    if (p && p.v !== 2 && p.examDate) {
      var fresh = window.nckBuildPlan(p.examDate, p.minutes || 60, p.daysPerWeek || 5);
      if (fresh) { nckPlanSave(NCK.cadre, fresh); return fresh; }
      return null;
    }
    return p && p.v === 2 ? p : null;
  }

  function sessions(p) { return p.weeks.reduce(function (a, w) { return a.concat(w.tasks); }, []); }

  function summary(p) {
    var list = sessions(p), t = today();
    var done = list.filter(function (s) { return p.done[s.id]; }).length;
    var open = list.filter(function (s) { return !p.done[s.id]; });
    return {
      total: list.length, done: done, pct: list.length ? Math.round(100 * done / list.length) : 0,
      behind: open.filter(function (s) { return s.date < t; }).length,
      /* today's session first, then anything missed, then the next one coming */
      next: open.filter(function (s) { return s.date === t; })[0] || open[0] || null,
      daysToGo: Math.max(0, nckDaysUntil(p.examDate))
    };
  }

  function when(s) { var t = today(); return s.date === t ? "Today" : s.date < t ? "Missed \u00b7 " + nice(s.date) : "Next \u00b7 " + nice(s.date); }

  function row(p, s) {
    var done = !!p.done[s.id], t = today();
    return '<li class="sp-row' + (done ? " is-done" : "") + (s.date === t ? " is-today" : "") + (!done && s.date < t ? " is-late" : "") + '">' +
      '<input type="checkbox" class="sp-tick" data-plan-done="' + esc(s.id) + '"' + (done ? " checked" : "") + ' aria-label="Mark ' + esc(s.label) + ' on ' + esc(nice(s.date)) + ' as done">' +
      '<span class="sp-day">' + esc(s.date === t ? "Today" : nice(s.date)) + "</span>" +
      '<span class="sp-what"><b>' + esc(s.label) + "</b><small>" + esc(s.detail) + "</small></span>" +
      '<button type="button" class="nck-btn-ghost sp-go" data-plan="start" data-id="' + esc(s.id) + '">Start</button></li>';
  }

  function weekBlock(p, w) {
    var done = w.tasks.filter(function (s) { return p.done[s.id]; }).length;
    return '<details class="sp-week" data-week="' + w.index + '"><summary><b>Week ' + w.index + "</b><span>" + esc(w.phase) + " \u00b7 " + esc(nice(w.start)) + " to " + esc(nice(w.end)) + "</span><em>" + done + "/" + w.tasks.length + '</em></summary><ul class="sp-list">' + w.tasks.map(function (s) { return row(p, s); }).join("") + "</ul></details>";
  }

  function form(p) {
    var d = nckPlanDefaults();
    return '<div class="nck-form"><label>Exam date<input class="nck-input" id="nckPlanExam" type="date" min="' + ymd(addDays(new Date(), 1)) + '" value="' + esc(d.examDate || "") + '"></label>' +
      '<label>Minutes per study day<input class="nck-input" id="nckPlanMins" type="number" min="15" max="240" step="5" value="' + esc(d.minutes) + '"></label>' +
      '<label>Study days per week<select class="nck-input" id="nckPlanDays">' + [3, 4, 5, 6, 7].map(function (n) { return '<option value="' + n + '"' + (n === d.daysPerWeek ? " selected" : "") + ">" + n + " days</option>"; }).join("") + "</select></label></div>" +
      '<div class="nck-actions sp-build"><button class="nck-btn nck-run-cta" data-on-click="nckGeneratePlan()">' + (p ? "Rebuild my plan" : "Build my plan") + "</button>" +
      (p ? '<span class="nck-muted">Rebuilding starts your ticks afresh.</span>' : "") + "</div>";
  }

  window.nckPlanHTML = function () {
    var p = current();
    if (!p) {
      return '<section class="sp-card sp-setup"><h3>Make your study plan</h3><p class="nck-muted">Tell us your exam date and how long you can study. You get a session for each study day, with your weaker subjects first.</p>' + form(null) + "</section>";
    }
    var s = summary(p), t = today();
    var now = p.weeks.filter(function (w) { return w.start <= t && t <= w.end; })[0] || p.weeks[p.weeks.length - 1];
    var later = p.weeks.filter(function (w) { return w.start > now.end; });
    var past = p.weeks.filter(function (w) { return w.end < now.start; });
    var up = s.next;
    return '<section class="sp-top"><div class="sp-card sp-count"><b>' + s.daysToGo + "</b><span>" + (s.daysToGo === 1 ? "day" : "days") + " to your exam</span><small>" + esc(nice(p.examDate)) + "</small></div>" +
      '<div class="sp-card sp-next">' + (up
        ? '<span class="sp-over">' + esc(when(up)) + "</span><h3>" + esc(up.label) + "</h3><p>" + esc(up.detail) + " \u00b7 about " + p.minutes + ' min</p><div class="nck-actions"><button type="button" class="nck-btn" data-plan="start" data-id="' + esc(up.id) + '">Start session</button><button type="button" class="nck-btn-ghost" data-plan="tick" data-id="' + esc(up.id) + '">Mark as done</button></div>'
        : '<span class="sp-over">All sessions done</span><h3>Well done</h3><p>Rest well, or rebuild the plan for more practice.</p>') + "</div></section>" +
      '<div class="sp-card sp-progress"><div><b>' + s.done + " of " + s.total + " sessions done</b><span>" + (s.behind ? s.behind + " to catch up" : "On track") + '</span></div><div class="sp-bar"><i style="width:' + s.pct + '%"></i></div></div>' +
      '<h3 class="sp-head">This week <span>' + esc(now.phase) + '</span></h3><ul class="sp-list sp-card">' + now.tasks.map(function (x) { return row(p, x); }).join("") + "</ul>" +
      (later.length ? '<h3 class="sp-head">Coming weeks</h3>' + later.map(function (w) { return weekBlock(p, w); }).join("") : "") +
      (past.length ? '<h3 class="sp-head">Earlier weeks</h3>' + past.map(function (w) { return weekBlock(p, w); }).join("") : "") +
      '<details class="sp-week sp-change"><summary><b>Change exam date or study time</b></summary><div class="sp-pad">' + form(p) + "</div></details>" +
      '<div class="nck-actions sp-build"><button class="nck-btn-ghost" data-on-click="nckPrintPlan()">Print / save plan</button><button class="nck-btn-ghost" data-on-click="nckClearPlan()">Clear plan</button></div>';
  };

  function find(p, id) { return sessions(p).filter(function (s) { return s.id === id; })[0]; }

  function setDone(id, on) {
    var p = current();
    if (!p) return;
    if (on) p.done[id] = 1; else delete p.done[id];
    nckPlanSave(NCK.cadre, p);
    var open = [].map.call(document.querySelectorAll(".sp-week[open]"), function (d) { return d.getAttribute("data-week"); });
    var y = window.scrollY;
    renderNck();
    open.forEach(function (w) { var d = document.querySelector('.sp-week[data-week="' + w + '"]'); if (d) d.open = true; });
    window.scrollTo(0, y);
  }

  function start(id) {
    var p = current(), s = p && find(p, id);
    if (!s) return;
    var n = p.weeks[0].qPerDay;
    if (s.type === "diagnostic") nckStartDiagnostic();
    else if (s.type === "weak") nckStartWeak(n);
    else if (s.type === "mixed") nckStartMix(n);
    else if (s.type === "review") { if (nckSrsStats(NCK.cadre).due) nckStartReview(n); else nckStartMix(Math.min(n, 20)); }
    else if (s.type === "mock") location.hash = "#/nck-prep/mock";
    else { NCK.practiceSubject = s.subject; location.hash = "#/nck-prep/practice"; }
  }

  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-plan]");
    if (!b) return;
    if (b.getAttribute("data-plan") === "start") start(b.getAttribute("data-id"));
    else setDone(b.getAttribute("data-id"), true);
  });
  document.addEventListener("change", function (e) {
    var id = e.target && e.target.getAttribute && e.target.getAttribute("data-plan-done");
    if (id) setDone(id, e.target.checked);
  });

  /* Dashboard: show the plan next to the exam countdown. */
  var dash = window.nvDashToday;
  if (typeof dash === "function") {
    window.nvDashToday = function () {
      var html = dash(), card;
      try {
        var p = current(), s = p && summary(p);
        card = '<section class="sp-card sp-dash"><div><span class="sp-over">STUDY PLAN</span>' + (p
          ? "<h4>" + esc(s.next ? s.next.label : "All sessions done") + '</h4><p class="sp-note">' + esc(s.next ? when(s.next) + " \u00b7 " : "") + s.done + " of " + s.total + " sessions done</p>"
          : '<h4>No study plan yet</h4><p class="sp-note">Add your exam date to get a session for each study day.</p>') +
          '</div><a class="nck-btn sp-link" href="#/nck-prep/plan">' + (p ? "Open my plan" : "Make a plan") + "</a></section>";
      } catch (e) { return html; }
      return html.replace('<section class="dt-new"', card + '<section class="dt-new"');
    };
  }

  /* Live exam countdown: days, hours, minutes and seconds on the dashboard. */
  function tick() {
    [].forEach.call(document.querySelectorAll("[data-countdown]"), function (el) {
      var left = Math.floor((new Date(el.getAttribute("data-countdown")) - Date.now()) / 1000);
      if (!(left > 0)) return; /* exam day: keep the "Today" text */
      if (!el.classList.contains("cd")) {
        el.className = "cd";
        el.setAttribute("role", "timer");
        el.innerHTML = ["days", "hours", "mins", "secs"].map(function (u) { return "<span><b></b><small>" + u + "</small></span>"; }).join("");
      }
      var parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
      [].forEach.call(el.querySelectorAll("b"), function (b, i) {
        var v = i ? String(parts[i]).padStart(2, "0") : String(parts[i]);
        if (b.textContent !== v) b.textContent = v;
      });
    });
  }
  setInterval(tick, 1000);
  new MutationObserver(tick).observe(document.getElementById("products-grid") || document.body, { childList: true });

  /* app.js may already have drawn the page before this file ran. */
  if (document.body.dataset.page === "nck" && NCK.tab === "plan") renderNck();
  else if (document.getElementById("dashReviews") && typeof renderProducts === "function") renderProducts("all");
  tick();
})();
