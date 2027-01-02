/* =====================================================================
   PAPER EXTRACTOR tab (separate from the Question builder / generator).
   Upload a past paper -> read the questions -> two independent AI passes choose the answer
   -> explanation written and audited -> you review the flagged ones -> publish as a Past paper.
   ===================================================================== */
const PX_SAVE = "nv_px_draft_v1";
const PX_POS_RE = /\b(option|choice|answer)\s+\(?[a-f1-4]\)?\b|\b(first|second|third|fourth|last)\s+(option|choice|answer)\b|\b[A-D]\s+is\s+(correct|wrong|incorrect)\b|\(\s*[A-D]\s*\)/i;
function pxFresh(){
  return {
    paper: { title: "", year: "", cadre: "KRCHN", minutes: "", access: "paid" },
    tier: "standard", improve: "off", preferredBloom: "", preferredDifficulty: "", preferredBlooms: [], preferredDifficulties: [],
    text: "", fileNotes: [], items: [], key: {},
    chunkDone: 0, chunkTotal: 0, textSig: "", extractDone: false,
    running: false, stop: false, stage: "", stageDone: 0, stageTotal: 0,
    log: [], usage: { inT: 0, outT: 0, calls: 0 }, filter: "review", page: 0,
    published: null, hiddenPublished: 0, restored: false, edit: {}, busy: {}
  };
}
let pxS = pxFresh();
(function pxLoad(){
  try {
    const raw = localStorage.getItem(PX_SAVE);
    if (!raw) return;
    const o = JSON.parse(raw);
    if (o && typeof o === "object") {
      pxS = Object.assign(pxFresh(), o, { running: false, stop: false, edit: {}, busy: {}, stage: "", restored: !!(o.items && o.items.length) });
    }
  } catch (e) {}
})();
function pxSave(){
  const o = Object.assign({}, pxS);
  delete o.running; delete o.stop; delete o.edit; delete o.busy;
  try { localStorage.setItem(PX_SAVE, JSON.stringify(o)); }
  catch (e) { try { o.text = ""; localStorage.setItem(PX_SAVE, JSON.stringify(o)); } catch (e2) {} }
}
function pxL(i){ return String.fromCharCode(65 + i); }
function pxNorm(s){ return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function pxSig(t){ t = String(t || ""); return t.length + ":" + t.slice(0, 60); }
function pxLog(msg){ pxS.log.push(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "  " + msg); if (pxS.log.length > 40) pxS.log.shift(); pxRenderProg(); }
function pxStage(label, done, total){ pxS.stage = label; pxS.stageDone = done; pxS.stageTotal = total; pxRenderProg(); }
const pxSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- reading files (keeps line breaks, which the PDF reader in the generator does not) ---------- */
async function pxExtractPdf(buf){
  await abLoadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
  const lib = window["pdfjs-dist/build/pdf"] || window.pdfjsLib;
  if (!lib) throw new Error("PDF library not available");
  lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const doc = await lib.getDocument({ data: buf }).promise;
  const pages = Math.min(doc.numPages, 80), out = [];
  for (let p = 1; p <= pages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const items = (content.items || []).filter((it) => it && typeof it.str === "string" && it.transform);
    items.sort((a, b) => (b.transform[5] - a.transform[5]) || (a.transform[4] - b.transform[4]));
    const lines = []; let cur = null;
    items.forEach((it) => {
      const y = it.transform[5], tol = Math.max(3, (it.height || 8) * 0.5);
      if (!cur || Math.abs(cur.y - y) > tol) { cur = { y, parts: [] }; lines.push(cur); }
      cur.parts.push(it);
    });
    const text = lines.map((ln) => {
      ln.parts.sort((a, b) => a.transform[4] - b.transform[4]);
      let s = "", prevEnd = null;
      ln.parts.forEach((it) => {
        const x = it.transform[4];
        if (prevEnd != null && x - prevEnd > 1.2 && s && !/\s$/.test(s) && !/^\s/.test(it.str)) s += " ";
        s += it.str; prevEnd = x + (it.width || 0);
      });
      return s.replace(/\s+$/, "");
    }).filter((s) => s.trim()).join("\n");
    out.push(text);
  }
  return { text: out.join("\n\n"), pages };
}
async function pxOnFiles(input){
  const files = Array.from((input && input.files) || []);
  const st = document.getElementById("pxFileStatus");
  if (!files.length) return;
  let added = "";
  for (const f of files) {
    try {
      if (st) st.textContent = "Reading " + f.name + "…";
      const name = f.name.toLowerCase();
      let text = "", note = "";
      if (name.endsWith(".pdf")) {
        const r = await pxExtractPdf(await f.arrayBuffer());
        text = r.text;
        note = f.name + ": " + r.pages + " pages, " + text.length + " characters";
        if (text.replace(/\s/g, "").length < r.pages * 150) note += " — very little text found. This looks like a scanned paper (images). Scanned papers need OCR first; paste the text instead.";
      } else if (name.endsWith(".docx")) {
        text = await abExtractDocx(await f.arrayBuffer());
        note = f.name + ": " + text.length + " characters";
      } else {
        text = await f.text();
        note = f.name + ": " + text.length + " characters";
      }
      added += "\n\n----- " + f.name + " -----\n\n" + text;
      pxS.fileNotes.push(note);
    } catch (e) {
      pxS.fileNotes.push(f.name + ": could not be read (" + (e && e.message ? e.message : "error") + ")");
    }
  }
  pxS.text = (pxS.text + added).slice(0, 600000);
  input.value = "";
  const ta = document.getElementById("pxText"); if (ta) ta.value = pxS.text;
  if (st) st.innerHTML = pxS.fileNotes.slice(-4).map(abEsc).join("<br>");
  pxSave();
}

/* ---------- splitting into parts that start at question boundaries ---------- */
function pxChunks(text){
  const lines = String(text || "").replace(/\r/g, "").split("\n");
  const startRe = /^\s*(?:Q(?:uestion)?\.?\s*)?\d{1,3}\s*[.)]\s*\S/i;
  const TARGET = 5500, HARD = 9000, chunks = [];
  let cur = [], len = 0;
  const flush = () => { const t = cur.join("\n"); if (t.trim()) chunks.push(t); cur = []; len = 0; };
  for (const ln of lines) {
    if (len >= TARGET && startRe.test(ln)) flush();
    else if (len >= HARD) flush();
    cur.push(ln); len += ln.length + 1;
  }
  flush();
  return chunks;
}

/* ---------- calling the AI worker ---------- */
async function pxCall(body){
  const key = abGetKey();
  const url = String(NCK_EXPLAIN_URL || "").replace(/\/$/, "");
  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await pxSleep(1500 * attempt);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 120000);
    try {
      const res = await fetch(url, {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify(Object.assign({ tier: pxS.tier }, body))
      });
      const data = await res.json().catch(() => ({}));
      clearTimeout(timer);
      if (res.status === 401) { const e = new Error("Admin key was not accepted. Lock and unlock again."); e.fatal = true; throw e; }
      if (res.ok && data && data.ok !== false) {
        if (data.usage) { pxS.usage.inT += data.usage.in || 0; pxS.usage.outT += data.usage.out || 0; pxS.usage.calls += data.usage.calls || 0; }
        return data;
      }
      lastErr = (data && data.error) || ("HTTP " + res.status);
      if (res.status === 400) break;
    } catch (e) {
      clearTimeout(timer);
      if (e && e.fatal) throw e;
      lastErr = e && e.name === "AbortError" ? "timed out" : (e && e.message) || "network error";
    }
  }
  throw new Error(lastErr || "failed");
}

/* ---------- step 1: read the questions ---------- */
function pxAddQuestion(q){
  const sig = pxNorm(q.q) + "|" + pxNorm((q.options || []).join("|"));
  const at = pxS.items.findIndex((x) => x.sig === sig);
  const it = {
    sig, n: q.n, q: q.q, options: q.options, keyGiven: q.keyGiven, needsFigure: !!q.needsFigure, incomplete: !!q.incomplete,
    figureOk: false, a1: null, a2: null, answer: -1, answerSource: "", topic: "", level: "",
    explanation: "", audit: null, disagree: "", posWords: false, status: "new", risk: []
  };
  if (at >= 0) { if (pxS.items[at].incomplete && !it.incomplete) pxS.items[at] = it; return; }
  pxS.items.push(it);
}
function pxApplyKey(){
  const keys = Object.keys(pxS.key || {});
  if (!keys.length) return;
  const seen = new Set(); let dup = false;
  pxS.items.forEach((it) => { if (it.n != null) { if (seen.has(it.n)) dup = true; seen.add(it.n); } });
  if (dup) { pxLog("Question numbers repeat (more than one paper in the file?), so the answer key was NOT applied automatically."); return; }
  let used = 0;
  pxS.items.forEach((it) => {
    const L = pxS.key[String(it.n)];
    if (!it.keyGiven && L && L.charCodeAt(0) - 65 < it.options.length) { it.keyGiven = L; used++; }
  });
  pxLog("Answer key found for " + used + " questions. The AI will still check it.");
}
async function pxStageExtract(){
  const sig = pxSig(pxS.text);
  if (sig !== pxS.textSig) { pxS.items = []; pxS.key = {}; pxS.chunkDone = 0; pxS.extractDone = false; pxS.textSig = sig; }
  const chunks = pxChunks(pxS.text);
  pxS.chunkTotal = chunks.length;
  pxStage("Reading the questions", pxS.chunkDone, chunks.length);
  for (let c = pxS.chunkDone; c < chunks.length; c++) {
    if (pxS.stop) return;
    let d;
    try { d = await pxCall({ mode: "paper-extract", text: chunks[c] }); }
    catch (e) { if (e.fatal) throw e; pxLog("Part " + (c + 1) + " of " + chunks.length + " could not be read (" + e.message + "). Press Continue to retry."); return; }
    (d.questions || []).forEach(pxAddQuestion);
    Object.assign(pxS.key, d.answerKey || {});
    pxS.chunkDone = c + 1;
    pxStage("Reading the questions", c + 1, chunks.length);
    pxLog("Part " + (c + 1) + "/" + chunks.length + ": " + (d.questions || []).length + " questions found (total " + pxS.items.length + ")");
    pxSave(); pxRenderReview();
  }
  pxApplyKey();
  pxS.extractDone = true;
  try { await pxDropPublished(null, true); } catch (e) {}   // already-published questions are dropped before any answer/explanation work is paid for
  pxS.items.forEach(pxDecide);
  pxSave();
}

/* ---------- step 2: choose the answer (two independent passes) ---------- */
function pxNeedsAnswer(it){
  if (it.status === "rejected" || it.needsFigure || it.options.length < 2 || it.answerSource === "manual") return false;
  const needTwo = !it.keyGiven;
  return !it.a1 || (needTwo && !it.a2);
}
async function pxStageAnswer(){
  const todo = []; pxS.items.forEach((it, i) => { if (pxNeedsAnswer(it)) todo.push(i); });
  const topics = abTopicList();
  let done = 0; pxStage("Choosing the correct answers (two passes)", 0, todo.length);
  for (let b = 0; b < todo.length; b += 6) {
    if (pxS.stop) return;
    const batch = todo.slice(b, b + 6);
    const send = (pass) => {
      const idxs = batch.filter((i) => pass === 1 ? !pxS.items[i].a1 : (!pxS.items[i].keyGiven && !pxS.items[i].a2));
      if (!idxs.length) return Promise.resolve(null);
      return pxCall({ mode: "paper-answer", pass, topics: pass === 1 ? topics : undefined,
        items: idxs.map((i) => ({ i, q: pxS.items[i].q, options: pxS.items[i].options })) });
    };
    const rs = await Promise.allSettled([send(1), send(2)]);
    rs.forEach((r, k) => {
      if (r.status === "rejected") { if (r.reason && r.reason.fatal) throw r.reason; pxLog("Answer pass " + (k + 1) + " failed for one group (" + (r.reason && r.reason.message) + "). Press Continue to retry."); return; }
      if (!r.value) return;
      (r.value.results || []).forEach((x) => {
        const it = pxS.items[x.i]; if (!it || !x.ok) return;
        it["a" + (k + 1)] = { pick: x.pick, confidence: x.confidence, flags: x.flags || [], note: x.note || "", topic: x.topic || "", level: x.level || "" };
        if (k === 0) { if (!it.topic && x.topic && x.topic !== "Other") it.topic = x.topic; if (!it.level && x.level) it.level = x.level; }
      });
    });
    batch.forEach((i) => pxDecide(pxS.items[i]));
    done += batch.length; pxStage("Choosing the correct answers (two passes)", done, todo.length);
    pxSave(); pxRenderReview();
  }
}

/* ---------- step 3: explanation + audit ---------- */
function pxNeedsExplain(it){
  return it.status !== "rejected" && !it.needsFigure && it.answer >= 0 && it.options.length === 4 && !it.explanation && !it.disagree;
}
async function pxStageExplain(){
  const todo = []; pxS.items.forEach((it, i) => { if (pxNeedsExplain(it)) todo.push(i); });
  let done = 0; pxStage("Writing and checking explanations", 0, todo.length);
  for (let b = 0; b < todo.length; b += 4) {
    if (pxS.stop) return;
    const batch = todo.slice(b, b + 4);
    try {
      const d = await pxCall({ mode: "paper-explain", items: batch.map((i) => ({ i, q: pxS.items[i].q, options: pxS.items[i].options, answer: pxS.items[i].answer })) });
      pxApplyExplain(d);
    } catch (e) { if (e.fatal) throw e; pxLog("Explanations failed for one group (" + e.message + "). Press Continue to retry."); }
    // The AI sometimes leaves a question out of a group (or the reply is cut off). Retry those one at a time.
    const missing = batch.filter((i) => pxNeedsExplain(pxS.items[i]));
    if (missing.length) {
      pxLog(missing.length + " question" + (missing.length === 1 ? "" : "s") + " came back without an explanation. Retrying one at a time…");
      for (const i of missing) {
        if (pxS.stop) return;
        for (let t = 1; t <= 1 && pxNeedsExplain(pxS.items[i]); t++) {
          try { pxApplyExplain(await pxCall({ mode: "paper-explain", items: [{ i, q: pxS.items[i].q, options: pxS.items[i].options, answer: pxS.items[i].answer }] })); }
          catch (e) { if (e.fatal) throw e; pxS.items[i].explainErr = e.message; }
        }
        const it = pxS.items[i];
        if (pxNeedsExplain(it)) { it.explainErr = it.explainErr || "The AI did not return a usable explanation."; pxLog("Still no explanation for #" + (i + 1) + ": " + it.explainErr); }
        else it.explainErr = "";
      }
    }
    batch.forEach((i) => pxDecide(pxS.items[i]));
    done += batch.length; pxStage("Writing and checking explanations", done, todo.length);
    pxSave(); pxRenderReview();
  }
}
function pxApplyExplain(d){
  (d.results || []).forEach((x) => {
    const it = pxS.items[x.i]; if (!it) return;
    if (x.disagree) { it.disagree = x.reason || "The explainer believes the chosen answer is wrong."; return; }
    if (!x.ok) return;
    it.explanation = x.explanation; it.audit = x.audit || null; it.posWords = !!x.positionWords; it.disagree = "";
  });
}
async function pxFillMissing(){
  if (pxS.running) return;
  if (!abGetKey()) { pxLog("Unlock the admin first."); return; }
  pxS.running = true; pxS.stop = false; pxRenderAll();
  try { await pxStageExplain(); pxS.items.forEach(pxDecide); const left = pxS.items.filter(pxNeedsExplain).length; pxLog(left ? left + " still have no explanation. Use Re-explain on those cards." : "All explanations are written."); }
  catch (e) { pxLog("Stopped: " + (e && e.message ? e.message : "error")); }
  pxS.running = false; pxS.stage = ""; pxSave(); pxRenderAll();
}
function pxMissingCount(){ return pxS.items.filter(pxNeedsExplain).length; }
async function pxExplainOne(i){
  const it = pxS.items[i];
  if (!it || it.answer < 0 || it.options.length !== 4) return;
  pxS.busy[i] = true; pxRenderReview();
  try {
    it.disagree = "";
    pxApplyExplain(await pxCall({ mode: "paper-explain", items: [{ i, q: it.q, options: it.options, answer: it.answer }] }));
    it.explainErr = it.explanation ? "" : "The AI did not return a usable explanation. Try Re-explain again.";
  } catch (e) { it.explainErr = e.message; pxLog("Could not write the explanation for #" + (i + 1) + ": " + e.message); }
  delete pxS.busy[i]; pxDecide(it); pxSave(); pxRenderReview();
}


/* ---------- optional: better wording (checked by an independent blind answer before it is offered) ---------- */
/** Detect form cues that can give the answer away (length / detail). */
function pxLengthCue(it){
  if (!it || !Array.isArray(it.options) || it.options.length !== 4 || it.answer < 0 || it.answer > 3) return "";
  const lens = it.options.map((o) => String(o || "").trim().length);
  const words = it.options.map((o) => String(o || "").trim().split(/\s+/).filter(Boolean).length);
  const ansL = lens[it.answer], ansW = words[it.answer];
  const maxL = Math.max.apply(null, lens), minL = Math.min.apply(null, lens);
  const maxW = Math.max.apply(null, words);
  const others = lens.filter((_, i) => i !== it.answer);
  const mean = others.reduce((a, b) => a + b, 0) / Math.max(1, others.length);
  if (ansL === maxL && lens.filter((l) => l === maxL).length === 1 && maxL - minL >= 6) return "key-longest";
  if (ansL === minL && lens.filter((l) => l === minL).length === 1 && maxL - minL >= 8) return "key-shortest";
  if (ansL > mean * 1.2 && ansL - mean >= 8) return "key-much-longer";
  if (ansW === maxW && words.filter((w) => w === maxW).length === 1 && maxW - Math.min.apply(null, words) >= 3) return "key-most-words";
  return "";
}
function pxCueProblems(it){
  const cue = pxLengthCue(it);
  if (!cue) return [];
  if (cue === "key-longest" || cue === "key-much-longer" || cue === "key-most-words") {
    return ["correct option is longer or more detailed than the distractors — balance lengths so the key is not obvious"];
  }
  if (cue === "key-shortest") return ["correct option is the shortest — balance lengths so the key is not obvious"];
  return ["option form may give the answer away — make all four options similar in length and detail"];
}
function pxNeedsImprove(it){
  return it.status !== "rejected" && !it.needsFigure && it.answer >= 0 && it.options.length === 4 && !it.proposal && !it.improved && !it.noImprove && !it.proposalErr;
}
function pxNeedsBalance(it){
  return it.status !== "rejected" && !it.needsFigure && it.answer >= 0 && it.options.length === 4 && !!pxLengthCue(it) && !it.proposal;
}
function pxApplyImprove(d){
  (d.results || []).forEach((x) => {
    const it = pxS.items[x.i]; if (!it) return;
    if (x.ok) { it.proposal = { q: x.q, options: x.options, note: x.note || "" }; it.proposalErr = ""; }
    else it.proposalErr = x.unchanged ? "Wording is already good." : ("No safe rewrite: " + (x.reason || "failed"));
  });
}
function pxAcceptProposal(i, auto){
  const it = pxS.items[i]; if (!it || !it.proposal) return;
  if (!it.orig) it.orig = { q: it.q, options: it.options.slice() };
  it.q = it.proposal.q; it.options = it.proposal.options.slice(); it.proposal = null; it.improved = true;
  it.explanation = ""; it.audit = null; it.disagree = ""; it.posWords = false;
  if (it.status === "approved") it.status = "review";
  pxDecide(it); pxSave();
  if (!auto) { pxRenderReview(); pxExplainOne(i); }
}
function pxDiscardProposal(i){ const it = pxS.items[i]; if (it) { it.proposal = null; it.noImprove = true; pxSave(); pxRenderReview(); } }
function pxRevertWording(i){
  const it = pxS.items[i]; if (!it || !it.orig) return;
  it.q = it.orig.q; it.options = it.orig.options.slice(); it.orig = null; it.improved = false; it.noImprove = true;
  it.explanation = ""; it.audit = null; it.posWords = false;
  if (it.status === "approved") it.status = "review";
  pxDecide(it); pxSave(); pxRenderReview(); pxExplainOne(i);
}
async function pxImproveOne(i){
  const it = pxS.items[i]; if (!it || it.answer < 0 || it.options.length !== 4) return;
  pxS.busy[i] = true; it.proposalErr = ""; it.noImprove = false; pxRenderReview();
  try {
    pxApplyImprove(await pxCall({
      mode: "paper-improve",
      items: [{ i, q: it.q, options: it.options, answer: it.answer, problems: pxCueProblems(it) }]
    }));
  } catch (e) { it.proposalErr = "Could not check the wording: " + e.message; }
  delete pxS.busy[i]; pxSave(); pxRenderReview();
}
async function pxStageImprove(){
  const todo = []; pxS.items.forEach((it, i) => { if (pxNeedsImprove(it) || pxNeedsBalance(it)) todo.push(i); });
  let done = 0; pxStage("Improving wording and balancing option lengths", 0, todo.length);
  for (let b = 0; b < todo.length; b += 4) {
    if (pxS.stop) return;
    const batch = todo.slice(b, b + 4);
    try {
      pxApplyImprove(await pxCall({
        mode: "paper-improve",
        items: batch.map((i) => ({
          i, q: pxS.items[i].q, options: pxS.items[i].options, answer: pxS.items[i].answer,
          problems: pxCueProblems(pxS.items[i])
        }))
      }));
      if (pxS.improve === "apply") batch.forEach((i) => pxAcceptProposal(i, true));
    } catch (e) { if (e.fatal) throw e; pxLog("Wording check failed for one group (" + e.message + "). Press Continue to retry."); }
    done += batch.length; pxStage("Improving wording and balancing option lengths", done, todo.length);
    pxSave(); pxRenderReview();
  }
}
async function pxBalanceLengths(){
  if (pxS.running) return;
  pxReadForm();
  if (!abGetKey()) { pxLog("Unlock the admin first."); return; }
  const todo = [];
  pxS.items.forEach((it, i) => { if (pxNeedsBalance(it)) todo.push(i); });
  if (!todo.length) {
    pxLog("No length/form cues found. Options already look balanced, or choose an answer first.");
    pxRenderProg();
    return;
  }
  if (!confirm("Rewrite " + todo.length + " question(s) so the correct option is not obvious by length or detail? You will review each suggested wording before it is applied (unless Better wording is set to Apply automatically).")) return;
  pxS.running = true; pxS.stop = false; pxRenderAll();
  let done = 0;
  pxStage("Balancing option lengths", 0, todo.length);
  try {
    for (let b = 0; b < todo.length; b += 4) {
      if (pxS.stop) break;
      const batch = todo.slice(b, b + 4);
      try {
        pxApplyImprove(await pxCall({
          mode: "paper-improve",
          items: batch.map((i) => ({
            i, q: pxS.items[i].q, options: pxS.items[i].options, answer: pxS.items[i].answer,
            problems: pxCueProblems(pxS.items[i])
          }))
        }));
        if (pxS.improve === "apply") batch.forEach((i) => pxAcceptProposal(i, true));
      } catch (e) {
        if (e.fatal) throw e;
        pxLog("Balance failed for one group (" + e.message + ").");
      }
      done += batch.length;
      pxStage("Balancing option lengths", done, todo.length);
      pxSave(); pxRenderReview();
    }
    const left = pxS.items.filter(pxNeedsBalance).length;
    const props = pxS.items.filter((it) => it.proposal).length;
    pxLog(props
      ? "Suggested balanced wording for " + props + " question(s). Accept each suggestion (or Accept all suggested wording)."
      : (left ? left + " still show a length cue — try again or edit by hand." : "Option lengths look balanced."));
  } catch (e) {
    pxLog("Stopped: " + (e && e.message ? e.message : "error"));
  }
  pxS.running = false; pxS.stage = ""; pxSave(); pxRenderAll();
}
function pxAcceptAll(){
  const n = pxS.items.filter((it) => it.proposal).length;
  if (!n || pxS.running) return;
  if (!confirm("Accept all " + n + " suggested rewrites? Each already passed the meaning check. Explanations will be rewritten to match.")) return;
  pxS.items.forEach((it, i) => { if (it.proposal) pxAcceptProposal(i, true); });
  pxRun();
}

/* ---------- deciding the answer and the risk flags ---------- */
function pxDecide(it){
  const risk = [];
  const k = it.keyGiven ? it.keyGiven.charCodeAt(0) - 65 : -1;
  const keyOk = k >= 0 && k < it.options.length;
  const p1 = it.a1, p2 = it.a2;
  let ai = null;
  if (p1 && p1.pick != null) { if (keyOk) ai = p1.pick; else if (p2 && p2.pick != null && p2.pick === p1.pick) ai = p1.pick; }
  const manual = it.answerSource === "manual";
  if (!manual) {
    if (keyOk) {
      it.answer = k; it.answerSource = "key";
      if (ai != null && ai !== k) risk.push("The paper's own key says " + pxL(k) + " but the AI chose " + pxL(ai) + ". Check which is right.");
    } else if (ai != null) { it.answer = ai; it.answerSource = "ai"; }
    else {
      it.answer = -1; it.answerSource = "";
      if (p1 && p2) risk.push("The two AI passes disagreed (" + (p1.pick == null ? "none" : pxL(p1.pick)) + " and " + (p2.pick == null ? "none" : pxL(p2.pick)) + "). Choose the answer yourself.");
    }
    const confs = [p1, p2].filter(Boolean).map((p) => p.confidence);
    if (confs.length && Math.min.apply(null, confs) < 75) risk.push("Low AI confidence (" + Math.min.apply(null, confs) + "%).");
    const flags = Array.from(new Set([].concat(p1 ? p1.flags : [], p2 ? p2.flags : [])));
    if (flags.length) risk.push("AI flags: " + flags.join(", ") + ".");
  }
  if (it.needsFigure && !it.figureOk) risk.push("Needs a figure or table that is not in the text.");
  if (it.incomplete) risk.push("Looks cut off. Check the text against the paper.");
  if (it.options.length !== 4) risk.push("Has " + it.options.length + " options; the site needs exactly 4.");
  if (new Set(it.options.map(pxNorm)).size < it.options.length) risk.push("Two options are identical.");
  if (it.disagree) risk.push("The explainer thinks the chosen answer is wrong: " + it.disagree);
  if (it.audit && !it.audit.ok) risk.push("Audit: " + ((it.audit.issues || []).join(" ") || "not approved."));
  if (it.explanation && it.posWords) risk.push("The explanation mentions an option by letter or position. Edit it.");
  const lenCue = pxLengthCue(it);
  if (lenCue === "key-longest" || lenCue === "key-much-longer" || lenCue === "key-most-words") {
    risk.push("Correct option is longer or more detailed than the others — a student could guess by length. Use Balance option lengths or Improve wording.");
  } else if (lenCue === "key-shortest") {
    risk.push("Correct option is the shortest — balance option lengths so form does not hint at the answer.");
  }
  // Bloom/difficulty come from rule + AI classify (pxStageClassify), not from preferred form ticks.
  // Preferred ticks are only a last-resort fill after classify if still empty (see pxApplyPreferredFallback).
  it.risk = risk;
  if (it.status !== "approved" && it.status !== "rejected") it.status = risk.length ? "review" : (it.explanation ? "clean" : "new");
}
const PX_BLOOM_TO_LEVEL = { remember: "recall", understand: "recall", apply: "application", analyze: "analysis", evaluate: "analysis" };
/** Zero-token heuristics for clear cases. Returns null when AI should decide. */
function pxRuleClassify(it){
  if (!it || !it.q) return null;
  const q = String(it.q).toLowerCase();
  const optText = (it.options || []).map((o) => String(o || "").toLowerCase()).join(" ");
  const hasClient = /\b(woman|mother|patient|client|neonate|infant|child|man|boy|girl|primigravida|multigravida|nurse caring)\b/.test(q);
  const actionPlan = /\b(most appropriate|next step|first action|first priority|plan for|should the nurse|nursing intervention|management of|what should|what is the (best|priority) (action|intervention|plan))\b/.test(q);
  const pureFact = /\b(normal (range|value|rate)|is called|is known as|definition of|what is the normal|baseline .+ is considered normal|recommended (dose|range))\b/.test(q)
    || (/\b(baseline|normal)\b/.test(q) && /\b(bpm|b\/min|mmhg|mmol|mg\/dl|g\/dl|beats)\b/.test(q + " " + optText));
  const whyMech = /\b(why|because|purpose of|mechanism|which best explains|is due to)\b/.test(q) && !actionPlan;
  if (pureFact && !actionPlan) {
    return { bloom: "remember", difficulty: "easy", level: "recall", source: "rule", reason: "fact/range recall" };
  }
  if (hasClient && actionPlan) {
    return { bloom: "apply", difficulty: "medium", level: "application", source: "rule", reason: "case + action/plan" };
  }
  if (whyMech && !hasClient) {
    return { bloom: "understand", difficulty: "medium", level: "recall", source: "rule", reason: "why/mechanism" };
  }
  return null;
}
function pxApplyClassifyResult(it, r){
  if (!it || !r) return;
  it.bloom = r.bloom;
  it.difficulty = r.difficulty || it.difficulty || "medium";
  it.level = r.level || PX_BLOOM_TO_LEVEL[r.bloom] || it.level || "";
  it.clsSource = r.source || "ai";
  it.clsReason = r.reason || "";
}
function pxApplyPreferredFallback(it){
  if (!it) return;
  const pBlooms = Array.isArray(pxS.preferredBlooms) && pxS.preferredBlooms.length
    ? pxS.preferredBlooms
    : (pxS.preferredBloom ? [pxS.preferredBloom] : []);
  const pDiffs = Array.isArray(pxS.preferredDifficulties) && pxS.preferredDifficulties.length
    ? pxS.preferredDifficulties
    : (pxS.preferredDifficulty ? [pxS.preferredDifficulty] : []);
  if (!it.bloom && pBlooms.length) {
    const idx = Math.max(0, pxS.items.indexOf(it));
    it.bloom = pBlooms[idx % pBlooms.length];
    if (!it.level) it.level = PX_BLOOM_TO_LEVEL[it.bloom] || "";
    it.clsSource = "preferred";
  }
  if (!it.difficulty && pDiffs.length) {
    const idx = Math.max(0, pxS.items.indexOf(it));
    it.difficulty = pDiffs[idx % pDiffs.length];
  }
}
function pxNeedsClassify(it){
  if (!it || it.status === "rejected" || it.answer < 0) return false;
  if (it.clsSource === "ai" || it.clsSource === "rule") return false;
  return true;
}
/** Rules first (free), AI only for leftovers. force=true redoes all non-rejected with answers. */
async function pxStageClassify(force){
  const todo = [];
  pxS.items.forEach((it, i) => {
    if (it.status === "rejected" || it.answer < 0) return;
    if (!force && (it.clsSource === "ai" || it.clsSource === "rule")) return;
    todo.push(i);
  });
  if (!todo.length) return { rules: 0, ai: 0, failed: 0 };
  let rules = 0, ai = 0, failed = 0;
  const needAi = [];
  todo.forEach((i) => {
    const r = pxRuleClassify(pxS.items[i]);
    if (r) { pxApplyClassifyResult(pxS.items[i], r); rules++; }
    else needAi.push(i);
  });
  pxStage("Classifying Bloom / difficulty (rules, then AI)", rules, todo.length);
  pxSave();
  for (let b = 0; b < needAi.length; b += 8) {
    if (pxS.stop) break;
    const batch = needAi.slice(b, b + 8);
    try {
      const d = await pxCall({
        mode: "classify-questions",
        items: batch.map((i) => {
          const it = pxS.items[i];
          return {
            i, cadre: (it.cadre || pxS.paper.cadre || "KRCHN"),
            topic: it.topic || "", q: it.q, options: it.options, answer: it.answer,
            explanation: it.explanation || ""
          };
        })
      });
      (d.results || []).forEach((x) => {
        const it = pxS.items[x.i];
        if (!it || !x.ok) { failed++; return; }
        pxApplyClassifyResult(it, { bloom: x.bloom, difficulty: x.difficulty, level: PX_BLOOM_TO_LEVEL[x.bloom], source: "ai", reason: x.reason || "" });
        ai++;
      });
    } catch (e) {
      if (e.fatal) throw e;
      failed += batch.length;
      pxLog("Classify failed for one group (" + e.message + "). Preferred tags used as fallback if set.");
    }
    pxStage("Classifying Bloom / difficulty (rules, then AI)", rules + ai, todo.length);
    pxSave(); pxRenderReview();
  }
  todo.forEach((i) => pxApplyPreferredFallback(pxS.items[i]));
  return { rules, ai, failed };
}
async function pxClassifyAll(force){
  if (pxS.running) return;
  if (!abGetKey()) { pxLog("Unlock the admin first."); return; }
  const n = pxS.items.filter((it) => it.status !== "rejected" && it.answer >= 0).length;
  if (!n) { pxLog("No answered questions to classify."); return; }
  if (force && !confirm("Re-classify Bloom and difficulty on " + n + " answered question(s)? Rules run first (free); AI only for unclear ones.")) return;
  pxS.running = true; pxS.stop = false; pxRenderAll();
  try {
    const r = await pxStageClassify(!!force);
    pxS.items.forEach(pxDecide);
    pxLog("Classified: " + r.rules + " by rules (no tokens), " + r.ai + " by AI" + (r.failed ? ", " + r.failed + " failed" : "") + ".");
  } catch (e) { pxLog("Stopped: " + (e && e.message ? e.message : "error")); }
  pxS.running = false; pxS.stage = ""; pxSave(); pxRenderAll();
}
function pxBlockers(it){
  const b = [];
  if (it.answer < 0) b.push("choose the correct answer");
  if (it.options.length !== 4) b.push("needs exactly 4 options");
  else if (new Set(it.options.map(pxNorm)).size < 4) b.push("options must be different");
  if (it.needsFigure && !it.figureOk) b.push("needs a figure (tick the box if the text is enough)");
  if (!it.explanation || it.explanation.trim().length < 40) b.push("needs an explanation");
  return b;
}

/* ---------- running ---------- */
function pxPendingCount(){
  return pxS.items.filter((it) => pxNeedsAnswer(it) || pxNeedsExplain(it) || (pxS.improve !== "off" && pxNeedsImprove(it))).length;
}
function pxResetAiOnItem(it){
  if (!it || it.status === "approved") return;
  it.a1 = null; it.a2 = null;
  if (it.answerSource !== "manual" && it.answerSource !== "key") {
    it.answer = -1; it.answerSource = "";
  }
  it.explanation = ""; it.audit = null; it.disagree = ""; it.posWords = false;
  it.proposal = null; it.proposalErr = ""; it.explainErr = "";
  it.improved = false; it.noImprove = false;
  if (it.status !== "rejected") it.status = "new";
}
/** mode: "start" | "continue" | "again" */
async function pxRun(mode){
  if (pxS.running) return;
  mode = mode === "again" ? "again" : mode === "continue" ? "continue" : "start";
  pxReadForm();
  if (!abGetKey()) { pxLog("Unlock the admin first."); return; }
  if (!pxS.items.length && pxS.text.replace(/\s/g, "").length < 40) { pxLog("Upload a paper or paste its text first."); return; }
  if (pxS.extractDone && !pxS.items.length && pxSig(pxS.text) === pxS.textSig) {
    pxLog("Every question from this paper has already been published or removed. Press Clear paper to start a new one.");
    pxRenderProg();
    return;
  }
  const textChanged = pxS.items.length && pxSig(pxS.text) !== pxS.textSig && pxS.text.replace(/\s/g, "").length >= 40;
  if (mode === "again") {
    if (textChanged) {
      if (!confirm("The paper text changed. Run again will re-read the paper and replace the " + pxS.items.length + " questions below. Continue?")) return;
    } else if (pxS.items.length) {
      if (!confirm("Run again will redo answers and explanations for questions that are not approved. Approved questions stay as they are. Continue?")) return;
      pxS.items.forEach(pxResetAiOnItem);
      pxSave();
    }
  } else if (mode === "continue") {
    if (!pxS.extractDone && !pxS.items.length) {
      pxLog("Nothing to continue yet. Press Start first.");
      return;
    }
    if (textChanged) {
      pxLog("The paper text changed. Press Run again to re-read it, or restore the previous text to Continue.");
      return;
    }
    if (pxS.extractDone && !pxPendingCount()) {
      pxLog("Nothing left to continue — all questions already have answers and explanations. Use Run again to redo non-approved ones.");
      return;
    }
  } else {
    // start
    if (textChanged && !confirm("The paper text changed. Starting will replace the " + pxS.items.length + " questions below. Continue?")) return;
  }
  pxS.running = true; pxS.stop = false; pxS.restored = false; pxRenderAll();
  try {
    const mustExtract = mode === "again"
      ? (textChanged || !pxS.extractDone)
      : (!pxS.extractDone || (mode === "start" && textChanged));
    if ((pxS.text.replace(/\s/g, "").length >= 40 || !pxS.extractDone) && mustExtract) {
      if (!pxS.extractDone || pxSig(pxS.text) !== pxS.textSig) await pxStageExtract();
    }
    if (!pxS.stop && pxS.extractDone) await pxStageAnswer();
    if (!pxS.stop && pxS.extractDone && pxS.improve !== "off") await pxStageImprove();
    if (!pxS.stop && pxS.extractDone) await pxStageExplain();
    if (!pxS.stop && pxS.extractDone) {
      const cls = await pxStageClassify(false);
      if (cls.rules || cls.ai) pxLog("Tags: " + cls.rules + " by rules (free), " + cls.ai + " by AI" + (cls.failed ? ", " + cls.failed + " failed" : "") + ".");
    }
    pxS.items.forEach(pxDecide);
    if (pxS.stop) pxLog("Stopped. Everything so far is saved. Press Continue to carry on.");
    else if (pxS.extractDone) {
      const left = pxPendingCount();
      pxLog(left ? left + " questions still need an answer or explanation. Press Continue to retry them." : "Done. Review the flagged questions, then publish.");
    }
  } catch (e) { pxLog("Stopped: " + (e && e.message ? e.message : "error")); }
  pxS.running = false; pxS.stage = ""; pxSave(); pxRenderAll();
}
function pxStop(){ if (pxS.running) { pxS.stop = true; pxLog("Stopping after the current step…"); } }
function pxClear(){
  if (pxS.running) return;
  if (pxS.items.length && !confirm("Clear this paper and all " + pxS.items.length + " questions? Publish or download first if you want to keep them.")) return;
  pxS = pxFresh(); try { localStorage.removeItem(PX_SAVE); } catch (e) {}
  renderAdminBank();
}
function pxReadForm(){
  const v = (id) => { const el = document.getElementById(id); return el ? el.value : null; };
  const t = v("pxTitle"); if (t != null) pxS.paper.title = t.trim();
  const y = v("pxYear"); if (y != null) pxS.paper.year = y.trim();
  const c = v("pxCadre"); if (c != null) pxS.paper.cadre = c;
  const m = v("pxMin"); if (m != null) pxS.paper.minutes = m.trim();
  const a = v("pxAccess"); if (a != null) pxS.paper.access = a;
  const tr = v("pxTier"); if (tr != null) pxS.tier = tr;
  const im = v("pxImprove"); if (im != null) pxS.improve = im;
  const blooms = abCheckedValues("pxBloom");
  const diffs = abCheckedValues("pxDifficulty");
  pxS.preferredBlooms = blooms;
  pxS.preferredDifficulties = diffs;
  pxS.preferredBloom = blooms[0] || "";
  pxS.preferredDifficulty = diffs[0] || "";
  const tx = v("pxText"); if (tx != null) pxS.text = tx;
}

/* ---------- review actions ---------- */
function pxSetAns(i, k){
  const it = pxS.items[i]; if (!it || k >= it.options.length) return;
  if (it.answer === k && it.answerSource === "manual") return;
  it.answer = k; it.answerSource = "manual";
  it.explanation = ""; it.audit = null; it.disagree = ""; it.posWords = false;
  if (it.status === "approved") it.status = "review";
  pxDecide(it); pxSave(); pxRenderReview();
  if (it.options.length === 4) pxExplainOne(i);
}
function pxSetTopic(i, v){ const it = pxS.items[i]; if (it) { it.topic = v; pxSave(); } }
function pxSetLevel(i, v){ const it = pxS.items[i]; if (it) { it.level = v; pxSave(); } }
function pxSetBloom(i, v){
  const it = pxS.items[i]; if (!it) return;
  it.bloom = v || "";
  if (v && !it.level) it.level = ({ remember: "recall", understand: "recall", apply: "application", analyze: "analysis", evaluate: "analysis" })[v] || "";
  pxSave();
}
function pxSetDifficulty(i, v){ const it = pxS.items[i]; if (it) { it.difficulty = v || ""; pxSave(); } }
function pxSetExpl(i, v){ const it = pxS.items[i]; if (it) { it.explanation = v; pxSave(); } }
function pxExplDone(i){
  const it = pxS.items[i]; if (!it) return;
  it.posWords = PX_POS_RE.test(it.explanation || ""); pxDecide(it); pxSave(); pxRenderReview();
}
function pxFigureOk(i, on){ const it = pxS.items[i]; if (it) { it.figureOk = !!on; pxDecide(it); pxSave(); pxRenderReview(); } }
function pxToggleEdit(i){ pxS.edit[i] = !pxS.edit[i]; pxRenderReview(); }
function pxSaveEdit(i){
  const it = pxS.items[i]; if (!it) return;
  const q = (document.getElementById("pxQ" + i) || {}).value || "";
  const opts = ((document.getElementById("pxO" + i) || {}).value || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6);
  if (q.trim().length < 5 || opts.length < 2) { pxLog("Keep a question and at least 2 options."); return; }
  const changed = q.trim() !== it.q || opts.join("|") !== it.options.join("|");
  it.q = q.trim(); it.options = opts; it.incomplete = false;
  if (changed) {
    if (it.answer >= opts.length) { it.answer = -1; it.answerSource = ""; }
    it.explanation = ""; it.audit = null; it.disagree = ""; it.posWords = false;
    if (it.status === "approved") it.status = "review";
  }
  pxS.edit[i] = false; pxDecide(it); pxSave(); pxRenderReview();
  if (changed && it.answer >= 0 && opts.length === 4) pxExplainOne(i);
}
function pxApprove(i){
  const it = pxS.items[i]; if (!it) return;
  if (pxBlockers(it).length) return;
  it.status = "approved"; pxSave(); pxRenderReview(); pxRenderProg();
}
function pxReject(i){ const it = pxS.items[i]; if (it) { it.status = it.status === "rejected" ? "review" : "rejected"; if (it.status === "review") pxDecide(it); pxSave(); pxRenderReview(); pxRenderProg(); } }
function pxApproveClean(){
  let n = 0;
  pxS.items.forEach((it) => { if (it.status === "clean" && !pxBlockers(it).length) { it.status = "approved"; n++; } });
  pxLog(n + " clean questions approved."); pxSave(); pxRenderReview(); pxRenderProg();
}
function pxFilter(f){ pxS.filter = f; pxS.page = 0; pxRenderReview(); }
function pxPage(p){ pxS.page = Math.max(0, p); pxRenderReview(); const el = document.getElementById("pxReview"); if (el) el.scrollIntoView({ block: "start" }); }
function pxCounts(){
  const c = { all: pxS.items.length, review: 0, clean: 0, approved: 0, rejected: 0, new: 0 };
  pxS.items.forEach((it) => { c[it.status] = (c[it.status] || 0) + 1; });
  return c;
}
function pxPublishableItems(){
  return pxS.items.filter((it) => it.status === "approved" && !pxBlockers(it).length);
}
function pxPayload(it){
  return {
    n: it.n, q: it.q, options: it.options, answer: it.answer, explanation: it.explanation.trim(),
    topic: it.topic && it.topic !== "Other" ? it.topic : "General", level: it.level || "",
    bloom: it.bloom || "", difficulty: it.difficulty || "",
    flags: ["paper-extractor", "answer:" + (it.answerSource || "ai")].concat(it.improved ? ["reworded"] : []).concat(it.risk.length ? ["reviewed"] : [])
  };
}
function pxPublishable(){ return pxPublishableItems().map(pxPayload); }

/* ---------- Nothing is ever published twice ----------
   The bank worker is the source of truth (it looks at every published question). This browser also keeps a small
   history of what it published, used only when the worker cannot be reached. */
const PX_LEDGER = "nv_px_published_v1";
function pxPubSig(it){ return pxNorm(it.q) + "|" + (it.options || []).map(pxNorm).filter(Boolean).sort().join("|"); }
function pxLedgerGet(){ try { const o = JSON.parse(localStorage.getItem(PX_LEDGER) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
function pxLedgerAdd(items, label){
  try {
    const o = pxLedgerGet(), at = new Date().toISOString().slice(0, 10);
    items.forEach((it) => { o[pxPubSig(it)] = { t: String(label || "").slice(0, 80), at }; });
    localStorage.setItem(PX_LEDGER, JSON.stringify(o));
  } catch (e) {}
}
/** Which of these items are already published? Returns { dups: Map(item -> where), viaServer }. */
async function pxCheckPublished(items){
  const dups = new Map();
  const api = String(NCK_BANK_API_URL || "").replace(/\/$/, ""), key = abGetKey();
  if (api && key && items.length) {
    try {
      const res = await fetch(api + "/admin/duplicates", {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ questions: items.map((it) => ({ q: it.q, options: it.options })) })
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d && d.ok && Array.isArray(d.duplicates)) {
        d.duplicates.forEach((x) => { if (items[x.i]) dups.set(items[x.i], x.where || "the question bank"); });
        return { dups, viaServer: true };
      }
    } catch (e) {}
  }
  const led = pxLedgerGet();
  items.forEach((it) => { const hit = led[pxPubSig(it)]; if (hit) dups.set(it, hit.t || "an earlier publish from this browser"); });
  return { dups, viaServer: false };
}
function pxRemoveItems(set){
  if (!set || !set.size) return 0;
  const before = pxS.items.length;
  pxS.items = pxS.items.filter((it) => !set.has(it));
  pxS.edit = {}; pxS.busy = {}; pxS.page = 0;
  return before - pxS.items.length;
}
/** Removes questions that are already published from the extractor. Returns how many were removed. */
async function pxDropPublished(items, quiet){
  const list = items || pxS.items.slice();
  if (!list.length) return 0;
  const r = await pxCheckPublished(list);
  const n = pxRemoveItems(new Set(r.dups.keys()));
  if (n) { pxS.hiddenPublished = (pxS.hiddenPublished || 0) + n; pxLog(n + " question" + (n === 1 ? " is" : "s are") + " already published, so " + (n === 1 ? "it was" : "they were") + " removed."); }
  else if (!quiet) pxLog("None of the " + list.length + " questions are already published.");
  if (!r.viaServer && list.length) pxLog("Could not reach the question bank to check, so only this browser's publish history was used. Deploy the updated NCK worker.");
  pxSave(); pxRenderProg(); pxRenderReview();
  return n;
}
async function pxRemovePublished(){
  if (pxS.running) return;
  const msg = document.getElementById("pxPubMsg");
  if (msg) { msg.style.color = "#173f35"; msg.textContent = "Checking the question bank…"; }
  const n = await pxDropPublished(null, false);
  const m2 = document.getElementById("pxPubMsg");
  if (m2) { m2.style.color = "#173f35"; m2.textContent = n ? n + " already-published question" + (n === 1 ? " was" : "s were") + " removed." : "None of these questions are already published."; }
}
/** After a publish request: remove what was published (and anything found to be a duplicate) from the extractor. */
function pxApplyPublishResult(items, d, offset, label, count){
  offset = offset || 0;
  const gone = new Set(), pub = [];
  const dupIdx = Array.isArray(d && d.duplicateIdx) ? d.duplicateIdx : [];
  let acc = Array.isArray(d && d.acceptedIdx) ? d.acceptedIdx : null;
  if (!acc && d && d.ok && !((d.rejected || []).length) && !d.skipped) acc = items.slice(offset, offset + (count || items.length - offset)).map((_, i) => i);   // older worker: only trust a clean publish
  (acc || []).forEach((i) => { const it = items[offset + i]; if (it) { gone.add(it); pub.push(it); } });
  dupIdx.forEach((i) => { const it = items[offset + i]; if (it) gone.add(it); });
  pxLedgerAdd(pub.concat(dupIdx.map((i) => items[offset + i]).filter(Boolean)), label);
  const removed = pxRemoveItems(gone);
  if (dupIdx.length) pxS.hiddenPublished = (pxS.hiddenPublished || 0) + dupIdx.length;
  return { removed, published: pub.length, duplicates: dupIdx.length };
}
function pxDownload(){
  const blob = new Blob([JSON.stringify({ paper: pxS.paper, questions: pxS.items }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "paper-review-" + (pxS.paper.title || "draft").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) + ".json";
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
async function pxPublish(){
  pxReadForm();
  let items = pxPublishableItems();
  const msg = document.getElementById("pxPubMsg");
  const say = (t, bad) => { const m = document.getElementById("pxPubMsg") || msg; if (m) { m.textContent = t; m.style.color = bad ? "#b42318" : "#173f35"; } };
  if (!pxS.paper.title) return say("Give the paper a title first, for example “KRCHN Nov 2023 Paper 1”.", true);
  if (!items.length) return say("Approve some questions first.", true);
  // Cheap guard: classify any approved items that still lack rule/AI tags
  const needCls = items.filter((it) => it.clsSource !== "ai" && it.clsSource !== "rule");
  if (needCls.length) {
    say("Classifying Bloom/difficulty on " + needCls.length + " question(s) before publish…");
    try {
      pxS.running = true; pxS.stop = false;
      await pxStageClassify(false);
      pxS.running = false;
      items = pxPublishableItems();
    } catch (e) {
      pxS.running = false;
      say("Could not finish classifying: " + (e && e.message ? e.message : "error"), true);
      return;
    }
  }
  say("Checking the question bank for questions that are already published…");
  const total = items.length;
  const chk = await pxCheckPublished(items);
  let removedFirst = 0;
  if (chk.dups.size) {
    removedFirst = pxRemoveItems(new Set(chk.dups.keys()));
    pxS.hiddenPublished = (pxS.hiddenPublished || 0) + removedFirst;
    items = items.filter((it) => !chk.dups.has(it));
    pxLog(removedFirst + " already-published question" + (removedFirst === 1 ? " was" : "s were") + " removed before publishing.");
    pxSave(); pxRenderProg(); pxRenderReview();
  }
  if (!items.length) return say("All " + total + " approved questions were already published, so they were removed from the extractor. Nothing to publish.", true);
  if (!confirm("Publish " + items.length + " approved questions as the past paper “" + pxS.paper.title + "”?" + (removedFirst ? " (" + removedFirst + " already-published question" + (removedFirst === 1 ? " was" : "s were") + " removed first.)" : "") + " They will be removed from the extractor afterwards, and a question can never be published twice.")) return;
  say("Publishing…");
  try {
    const api = String(NCK_BANK_API_URL || "").replace(/\/$/, "");
    const res = await fetch(api + "/publish-paper", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + abGetKey() },
      body: JSON.stringify({ title: pxS.paper.title, year: pxS.paper.year, cadre: pxS.paper.cadre, minutes: pxS.paper.minutes, access: pxS.paper.access, skipDuplicates: true, questions: items.map(pxPayload) })
    });
    const d = await res.json().catch(() => ({}));
    const r = pxApplyPublishResult(items, d, 0, pxS.paper.title);
    if (!res.ok) { pxSave(); pxRenderProg(); pxRenderReview(); throw new Error((d && d.error) || ("HTTP " + res.status)); }
    pxS.published = { title: pxS.paper.title, count: d.questionCount, at: new Date().toLocaleString() };
    pxSave(); pxRenderProg(); pxRenderReview();
    say("Published " + d.questionCount + " questions and removed them from the extractor." + ((d.rejected || []).length ? " " + d.rejected.length + " were refused by the server and kept here so you can fix them." : "") + (r.duplicates ? " " + r.duplicates + " turned out to be already published and were removed." : "") + " " + (d.message || ""));
  } catch (e) { say("Could not publish: " + (e && e.message ? e.message : "error"), true); }
}

// Publish the approved questions as TOPIC practice (same route the Question builder uses: /publish-bank).
async function pxPublishTopics(){
  pxReadForm();
  let items = pxPublishableItems();
  const msg = document.getElementById("pxPubMsg");
  const say = (t, bad) => { const m = document.getElementById("pxPubMsg") || msg; if (m) { m.textContent = t; m.style.color = bad ? "#b42318" : "#173f35"; } };
  const needCls = items.filter((it) => it.clsSource !== "ai" && it.clsSource !== "rule");
  if (needCls.length) {
    say("Classifying Bloom/difficulty on " + needCls.length + " question(s) before publish…");
    try {
      pxS.running = true; pxS.stop = false;
      await pxStageClassify(false);
      pxS.running = false;
      items = pxPublishableItems();
    } catch (e) {
      pxS.running = false;
      say("Could not finish classifying: " + (e && e.message ? e.message : "error"), true);
      return;
    }
  }
  const cadre = String(pxS.paper.cadre || "").trim();
  if (cadre !== "KRCHN" && cadre !== "BScN") return say("Choose the cadre (KRCHN or BScN) for this paper first.", true);
  if (!items.length) return say("Approve some questions first.", true);
  const key = abGetKey();
  if (!key) return say("Admin key missing. Unlock again.", true);
  const api = String(NCK_BANK_API_URL || "").replace(/\/$/, "");
  if (!api) return say("NCK_BANK_API_URL is not set, cannot publish to R2.", true);
  const label = pxS.paper.title || "Past paper";
  say("Checking the question bank for questions that are already published…");
  const total = items.length;
  const chk = await pxCheckPublished(items);
  let removedFirst = 0;
  if (chk.dups.size) {
    removedFirst = pxRemoveItems(new Set(chk.dups.keys()));
    pxS.hiddenPublished = (pxS.hiddenPublished || 0) + removedFirst;
    items = items.filter((it) => !chk.dups.has(it));
    pxLog(removedFirst + " already-published question" + (removedFirst === 1 ? " was" : "s were") + " removed before publishing.");
    pxSave(); pxRenderProg(); pxRenderReview();
  }
  if (!items.length) return say("All " + total + " approved questions were already published, so they were removed from the extractor. Nothing to publish.", true);
  if (!confirm("Publish " + items.length + " approved questions as TOPIC practice questions (" + cadre + ")?" + (removedFirst ? " (" + removedFirst + " already-published question" + (removedFirst === 1 ? " was" : "s were") + " removed first.)" : "") + " They will be sorted by their topic and mixed into practice, then removed from the extractor. A question can never be published twice.")) return;
  // The bank checks every question has a level and a short source note. Paper questions get the paper's title as the source.
  const srcNote = ("Past paper: " + label).split(/\s+/).slice(0, 20).join(" ");
  const LV = { remember: "recall", understand: "recall", apply: "application", analyze: "analysis", evaluate: "analysis" };
  const list = items.map(pxPayload).map((q) => ({
    q: q.q, options: q.options, answer: q.answer, explanation: q.explanation,
    topic: q.topic, cadre: cadre, group: "General",
    level: ["recall", "application", "analysis"].indexOf(q.level) >= 0 ? q.level : (LV[q.bloom] || "application"),
    bloom: q.bloom || "", difficulty: q.difficulty || "",
    source_quote: srcNote, flags: q.flags
  }));
  const topics = {}; list.forEach((q) => { topics[q.topic] = (topics[q.topic] || 0) + 1; });
  const mainTopic = Object.keys(topics).sort((a, b) => topics[b] - topics[a])[0] || "General";
  const safe = String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "paper";
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  let done = 0, skipped = 0, dups = 0, parts = 0;
  try {
    for (let i = 0; i < list.length; i += 500) {
      const chunk = list.slice(i, i + 500); parts++;
      say("Publishing " + (i + chunk.length) + " of " + list.length + " to R2…");
      const res = await fetch(api + "/publish-bank", {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({
          filename: "nck-" + safe + "-" + stamp + "-" + Math.random().toString(36).slice(2, 6) + (list.length > 500 ? "-p" + parts : "") + ".json",
          subject: mainTopic, topic: mainTopic, cadre: cadre, title: label + " (extracted)", skipDuplicates: true, questions: chunk
        })
      });
      const d = await res.json().catch(() => ({}));
      const r = pxApplyPublishResult(items, d, i, label, chunk.length);
      dups += r.duplicates;
      if (!res.ok || !d.ok) {
        pxSave(); pxRenderProg(); pxRenderReview();
        if (res.status === 409) { pxLog((d && d.error) || "Already published."); continue; }
        throw new Error((d && d.error) || ("HTTP " + res.status) + (res.status === 401 ? " (admin key does not match the NCK Worker)" : ""));
      }
      done += d.questionCount || 0; skipped += d.skipped || 0;
    }
    if (done) pxS.published = { title: label + " (topic practice)", count: done, at: new Date().toLocaleString() };
    pxSave(); pxRenderProg(); pxRenderReview();
    say((done ? "Published " + done + " questions to topic practice and removed them from the extractor." : "Nothing new was published.") + (dups ? " " + dups + " were already published and were removed." : "") + (skipped ? " " + skipped + " were refused by the server's checks and kept here so you can fix them." : "") + (done ? " They can take up to a minute to appear." : ""), !done);
  } catch (e) { say("Could not publish: " + (e && e.message ? e.message : "error") + (done ? " (" + done + " already saved before the error)" : ""), true); }
}

/* ---------- drawing ---------- */
function pxCss(){
  if (document.getElementById("px-css")) return;
  const st = document.createElement("style"); st.id = "px-css";
  st.textContent = `
  .px-box{background:var(--surface,#fcfaf5);border:1px solid var(--line,#d9d4c7);border-radius:14px;padding:16px 18px;margin:0 0 14px;}
  .px-box h3{margin:0 0 8px;font-family:NvNum,Lora,Georgia,serif;color:var(--green,#173f35);font-size:1.05rem;}
  .px-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:8px 0;}
  .px-box label{display:block;font-size:.78rem;font-weight:700;color:var(--ink,#21382f);margin:0 0 3px;}
  .px-box input,.px-box select,.px-box textarea{width:100%;box-sizing:border-box;border:1.5px solid var(--line,#d9d4c7);border-radius:9px;padding:8px 10px;font:inherit;font-size:.9rem;background:#fff;color:var(--ink,#21382f);}
  .px-box textarea{min-height:110px;font-family:ui-monospace,Menlo,monospace;font-size:.8rem;}
  .px-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 0;}
  .px-hint{color:var(--ink-70,#64746b);font-size:.84rem;margin:4px 0;}
  .px-bar{height:10px;border-radius:99px;background:#e9e4d6;overflow:hidden;margin:8px 0;}
  .px-bar i{display:block;height:100%;background:var(--green,#173f35);transition:width .3s;}
  .px-stats{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;}
  .px-stat{background:#fff;border:1px solid var(--line,#d9d4c7);border-radius:99px;padding:3px 11px;font-size:.8rem;}
  .px-log{font:.76rem ui-monospace,Menlo,monospace;color:#4b5c53;max-height:120px;overflow:auto;white-space:pre-wrap;background:#fff;border:1px solid var(--line,#d9d4c7);border-radius:9px;padding:8px;}
  .px-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;}
  .px-chip{border:1.5px solid var(--line,#d9d4c7);background:#fff;border-radius:99px;padding:5px 12px;font-size:.82rem;font-weight:600;cursor:pointer;font-family:inherit;color:var(--ink,#21382f);}
  .px-chip.on{background:var(--green,#173f35);color:#fff;border-color:var(--green,#173f35);}
  .px-card{background:#fff;border:1px solid var(--line,#d9d4c7);border-left:5px solid #c98a2c;border-radius:12px;padding:14px 16px;margin:0 0 12px;}
  .px-card.clean{border-left-color:#2f8f5b;} .px-card.approved{border-left-color:#173f35;background:#f3f8f4;} .px-card.rejected{border-left-color:#999;opacity:.6;}
  .px-hd{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 6px;}
  .px-badge{font-size:.72rem;font-weight:700;border-radius:99px;padding:2px 9px;background:#f6e9cf;color:#7a5316;}
  .px-badge.clean{background:#dff3e6;color:#1d6b43;} .px-badge.approved{background:#cfe6d8;color:#173f35;} .px-badge.rejected{background:#e5e5e5;color:#555;}
  .px-q{margin:4px 0 8px;font-weight:600;white-space:pre-wrap;}
  .px-opts{list-style:none;margin:0 0 8px;padding:0;}
  .px-opts li{display:flex;gap:8px;align-items:flex-start;padding:4px 6px;border-radius:8px;margin:2px 0;}
  .px-opts li.ok{background:#e4f3ea;}
  .px-opts button{flex:none;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line,#d9d4c7);background:#fff;font-weight:700;cursor:pointer;font-size:.78rem;color:var(--ink,#21382f);}
  .px-opts li.ok button{background:#173f35;color:#fff;border-color:#173f35;}
  .px-prop{margin:8px 0;padding:10px 12px;background:#eef6ff;border:1px solid #c9ddf3;border-radius:10px;}
  .px-risk{margin:6px 0;padding:8px 10px 8px 26px;background:#fff6e6;border-radius:9px;font-size:.84rem;color:#7a5316;}
  .px-ai{font-size:.8rem;color:#4b5c53;margin:4px 0;}
  .px-card textarea{width:100%;box-sizing:border-box;min-height:96px;border:1.5px solid var(--line,#d9d4c7);border-radius:9px;padding:8px 10px;font:inherit;font-size:.86rem;}
  .px-card select{border:1.5px solid var(--line,#d9d4c7);border-radius:9px;padding:6px 8px;font:inherit;font-size:.82rem;max-width:100%;}
  .px-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center;}
  `;
  document.head.appendChild(st);
}
function pxProgHTML(){
  const c = pxCounts(), answered = pxS.items.filter((it) => it.answer >= 0).length, explained = pxS.items.filter((it) => it.explanation).length;
  const pct = pxS.stageTotal ? Math.round(100 * pxS.stageDone / pxS.stageTotal) : 0;
  return `
    ${pxS.running || pxS.stage ? `<div><b>${abEsc(pxS.stage || "Working…")}</b> <span class="px-hint">${pxS.stageDone} of ${pxS.stageTotal}</span></div><div class="px-bar"><i style="width:${pct}%"></i></div>` : ""}
    <div class="px-stats">
      <span class="px-stat">Questions read <b>${c.all}</b></span>
      <span class="px-stat">Answered <b>${answered}</b></span>
      <span class="px-stat">Explained <b>${explained}</b></span>
      <span class="px-stat">Need review <b>${c.review + c.new}</b></span>
      <span class="px-stat">Clean <b>${c.clean}</b></span>
      <span class="px-stat">Approved <b>${c.approved}</b></span>
      <span class="px-stat">Already published (removed) <b>${pxS.hiddenPublished || 0}</b></span>
      <span class="px-stat">AI use <b>${pxS.usage.inT.toLocaleString()}</b> in / <b>${pxS.usage.outT.toLocaleString()}</b> out tokens</span>
    </div>
    ${pxS.log.length ? `<div class="px-log">${abEsc(pxS.log.slice(-8).join("\n"))}</div>` : ""}`;
}
function pxCardHTML(it, i){
  const st = it.status, edit = !!pxS.edit[i], busy = !!pxS.busy[i], blockers = pxBlockers(it);
  const label = { review: "Needs review", clean: "Clean", approved: "Approved", rejected: "Rejected", new: "In progress" }[st] || st;
  const a1 = it.a1, a2 = it.a2, pk = (p) => p ? (p.pick == null ? "none" : pxL(p.pick)) + " (" + p.confidence + "%)" : "–";
  const src = it.answerSource === "key" ? "the paper's key" : it.answerSource === "ai" ? "both AI passes agree" : it.answerSource === "manual" ? "chosen by you" : "not decided";
  const topics = abTopicList().concat(["Other"]);
  const notes = [a1 && a1.note ? "Pass 1: " + a1.note : "", a2 && a2.note ? "Pass 2: " + a2.note : ""].filter(Boolean);
  return `
  <div class="px-card ${st}" id="pxc${i}">
    <div class="px-hd"><b>${it.n != null ? "Q" + it.n : "#" + (i + 1)}</b><span class="px-badge ${st}">${label}</span>${it.improved ? `<span class="px-badge approved">Reworded</span>` : ""}${pxLengthCue(it) ? `<span class="px-badge" title="Option length may give the answer away">Length cue</span>` : ""}
      ${it.keyGiven ? `<span class="px-hint">Paper key: ${abEsc(it.keyGiven)}</span>` : ""}</div>
    ${edit ? `
      <label>Question</label><textarea id="pxQ${i}">${abEsc(it.q)}</textarea>
      <label>Options (one per line, without letters)</label><textarea id="pxO${i}">${abEsc(it.options.join("\n"))}</textarea>
      <div class="px-acts"><button class="nck-btn" data-on-click="pxSaveEdit(${i})">Save changes</button><button class="nck-btn-ghost" data-on-click="pxToggleEdit(${i})">Cancel</button></div>`
    : `
      <div class="px-q">${abEsc(it.q)}</div>
      <ul class="px-opts">${it.options.map((o, k) => `<li class="${k === it.answer ? "ok" : ""}"><button title="Mark as the correct answer" data-on-click="pxSetAns(${i},${k})">${pxL(k)}</button><span>${abEsc(o)}</span></li>`).join("")}</ul>
      <div class="px-ai">Answer from <b>${src}</b> · AI pass 1: ${pk(a1)} · AI pass 2: ${pk(a2)}</div>
      ${notes.length ? `<div class="px-ai">${notes.map(abEsc).join("<br>")}</div>` : ""}
      ${it.proposal ? `<div class="px-prop"><b>Suggested wording</b> <span class="px-hint">(${abEsc(it.proposal.note || "clearer wording")}; an independent check chose the same answer)</span>
        <div class="px-q">${abEsc(it.proposal.q)}</div>
        <ul class="px-opts">${it.proposal.options.map((o, k) => `<li class="${k === it.answer ? "ok" : ""}"><button disabled>${pxL(k)}</button><span>${abEsc(o)}</span></li>`).join("")}</ul>
        <div class="px-acts"><button class="nck-btn" data-on-click="pxAcceptProposal(${i})">Use this wording</button><button class="nck-btn-ghost" data-on-click="pxDiscardProposal(${i})">Keep original</button></div></div>` : ""}
      ${it.proposalErr && !it.proposal ? `<div class="px-hint">${abEsc(it.proposalErr)}</div>` : ""}
      ${!it.explanation && !busy ? `<div class="px-risk" style="padding-left:12px">${it.answer < 0 ? "No explanation yet: choose the correct answer first." : abEsc(it.explainErr || "No explanation yet.") + " Press Re-explain, or use Write missing explanations above."}</div>` : ""}
      ${it.risk.length ? `<ul class="px-risk">${it.risk.map((r) => `<li>${abEsc(r)}</li>`).join("")}</ul>` : ""}
      ${it.needsFigure ? `<label class="px-hint"><input type="checkbox" ${it.figureOk ? "checked" : ""} data-on-change="pxFigureOk(${i},this.checked)"> The text is enough without the figure</label>` : ""}
      <label class="px-hint" style="margin-top:8px">Explanation ${busy ? "(writing…)" : ""}</label>
      <textarea ${busy ? "disabled" : ""} data-on-input="pxSetExpl(${i},this.value)" data-on-change="pxExplDone(${i})" placeholder="Written after the answer is chosen">${abEsc(it.explanation)}</textarea>
      <div class="px-acts">
        <select data-on-change="pxSetTopic(${i},this.value)"><option value="">Topic…</option>${topics.map((t) => `<option ${t === it.topic ? "selected" : ""}>${abEsc(t)}</option>`).join("")}</select>
        <select data-on-change="pxSetLevel(${i},this.value)"><option value="">Level…</option>${["recall", "application", "analysis"].map((l) => `<option ${l === it.level ? "selected" : ""}>${l}</option>`).join("")}</select>
        <select data-on-change="pxSetBloom(${i},this.value)"><option value="">Bloom…</option>${["remember", "understand", "apply", "analyze", "evaluate"].map((b) => `<option value="${b}" ${b === it.bloom ? "selected" : ""}>${({ remember: "Recall", understand: "Understanding", apply: "Application", analyze: "Analysis", evaluate: "Evaluation" })[b]}</option>`).join("")}</select>
        <select data-on-change="pxSetDifficulty(${i},this.value)"><option value="">Difficulty…</option>${["easy", "medium", "hard"].map((d) => `<option value="${d}" ${d === it.difficulty ? "selected" : ""}>${d}</option>`).join("")}</select>
        <button class="nck-btn" ${blockers.length || st === "approved" ? "disabled" : ""} data-on-click="pxApprove(${i})" title="${abEsc(blockers.join("; "))}">${st === "approved" ? "Approved" : "Approve"}</button>
        <button class="nck-btn-ghost" ${busy ? "disabled" : ""} data-on-click="pxExplainOne(${i})">Re-explain</button>
        <button class="nck-btn-ghost" ${busy || it.answer < 0 || it.options.length !== 4 ? "disabled" : ""} data-on-click="pxImproveOne(${i})">${pxLengthCue(it) ? "Balance / improve wording" : "Improve wording"}</button>
        ${it.improved ? `<button class="nck-btn-ghost" data-on-click="pxRevertWording(${i})">Back to original wording</button>` : ""}
        <button class="nck-btn-ghost" data-on-click="pxToggleEdit(${i})">Edit text</button>
        <button class="nck-btn-ghost" data-on-click="pxReject(${i})">${st === "rejected" ? "Restore" : "Reject"}</button>
        ${blockers.length && st !== "approved" ? `<span class="px-hint">To approve: ${abEsc(blockers.join("; "))}</span>` : ""}
      </div>`}
  </div>`;
}
function pxReviewHTML(){
  if (!pxS.items.length) return pxS.published ? `<div class="px-box"><h3>Review</h3><p class="px-hint">Nothing left to review. Published questions are removed from the extractor so they cannot be published twice.</p><p class="ab-status" id="pxPubMsg" style="margin:8px 0 0">Last published: ${abEsc(pxS.published.title)} (${pxS.published.count} questions) at ${abEsc(pxS.published.at)}</p></div>` : "";
  const c = pxCounts(), f = pxS.filter, PAGE = 15;
  const match = (it) => f === "all" ? true : f === "review" ? (it.status === "review" || it.status === "new") : it.status === f;
  const list = []; pxS.items.forEach((it, i) => { if (match(it)) list.push(i); });
  const pages = Math.max(1, Math.ceil(list.length / PAGE)); if (pxS.page >= pages) pxS.page = pages - 1;
  const chips = [["review", "Needs review", c.review + c.new], ["clean", "Clean", c.clean], ["approved", "Approved", c.approved], ["rejected", "Rejected", c.rejected], ["all", "All", c.all]];
  const nPub = pxPublishable().length;
  return `
    <div class="px-box">
      <h3>Review</h3>
      <p class="px-hint">“Clean” means both AI passes agreed, confidence was high, the explanation passed the audit and nothing was flagged. Flagged questions are the ones to read carefully. Only <b>approved</b> questions are published. You choose where they go: <b>past paper</b> (timed paper in the Past papers tab) or <b>topic practice</b> (sorted by topic, like the Question builder). Published questions are removed from this list, and a question that is already published is never published again.</p>
      <div class="px-chips">${chips.map(([id, l, n]) => `<button class="px-chip ${f === id ? "on" : ""}" data-on-click="pxFilter(${abJsArg(id)})">${l} (${n})</button>`).join("")}</div>
      <div class="px-row">
        <button class="nck-btn-ghost" data-on-click="pxFillMissing()" ${pxMissingCount() && !pxS.running ? "" : "disabled"}>Write missing explanations (${pxMissingCount()})</button>
        <button class="nck-btn-ghost" data-on-click="pxBalanceLengths()" ${pxS.items.some(pxNeedsBalance) && !pxS.running ? "" : "disabled"}>Balance option lengths (${pxS.items.filter(pxNeedsBalance).length})</button>
        <button class="nck-btn-ghost" data-on-click="pxClassifyAll(false)" ${pxS.items.some(pxNeedsClassify) && !pxS.running ? "" : "disabled"}>Classify missing tags</button>
        <button class="nck-btn-ghost" data-on-click="pxClassifyAll(true)" ${pxS.items.some((it) => it.status !== "rejected" && it.answer >= 0) && !pxS.running ? "" : "disabled"}>Re-classify all tags</button>
        <button class="nck-btn-ghost" data-on-click="pxApproveClean()" ${c.clean ? "" : "disabled"}>Approve all clean (${c.clean})</button>
        <button class="nck-btn-ghost" data-on-click="pxAcceptAll()" ${pxS.items.some((it) => it.proposal) && !pxS.running ? "" : "disabled"}>Accept all suggested wording (${pxS.items.filter((it) => it.proposal).length})</button>
        <button class="nck-btn" data-on-click="pxPublish()" ${nPub ? "" : "disabled"}>Publish as past paper (${nPub})</button>
        <button class="nck-btn" data-on-click="pxPublishTopics()" ${nPub ? "" : "disabled"}>Publish to topic practice (${nPub})</button>
        <button class="nck-btn-ghost" data-on-click="pxRemovePublished()" ${pxS.running ? "disabled" : ""}>Remove already published</button>
        <button class="nck-btn-ghost" data-on-click="pxDownload()">Download JSON</button>
      </div>
      <p class="ab-status" id="pxPubMsg" style="margin:8px 0 0">${pxS.published ? "Last published: " + abEsc(pxS.published.title) + " (" + pxS.published.count + " questions) at " + abEsc(pxS.published.at) : ""}</p>
    </div>
    ${list.slice(pxS.page * PAGE, pxS.page * PAGE + PAGE).map((i) => pxCardHTML(pxS.items[i], i)).join("") || `<p class="px-hint">Nothing in this list.</p>`}
    ${pages > 1 ? `<div class="px-row"><button class="nck-btn-ghost" ${pxS.page ? "" : "disabled"} data-on-click="pxPage(${pxS.page - 1})">Previous</button><span class="px-hint">Page ${pxS.page + 1} of ${pages}</span><button class="nck-btn-ghost" ${pxS.page < pages - 1 ? "" : "disabled"} data-on-click="pxPage(${pxS.page + 1})">Next</button></div>` : ""}`;
}
function pxRenderProg(){ const el = document.getElementById("pxProg"); if (el) el.innerHTML = pxProgHTML(); }
function pxRenderReview(){
  const el = document.getElementById("pxReview"); if (!el) return;
  // do not redraw while the admin is typing in a box on a card
  const a = document.activeElement;
  if (a && el.contains(a) && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && pxS.running) return;
  el.innerHTML = pxReviewHTML();
}
function pxRenderAll(){ pxRenderProg(); pxRenderReview(); const b = document.getElementById("pxBtns"); if (b) b.innerHTML = pxBtnsHTML(); }
function pxBtnsHTML(){
  const has = pxS.items.length > 0;
  const pending = pxPendingCount();
  if (pxS.running) {
    return `<button class="nck-btn" data-on-click="pxStop()">Stop</button><span class="px-hint">Working… you can leave this tab open. Progress is saved as it goes.</span>`;
  }
  if (!has && !pxS.extractDone) {
    return `<button class="nck-btn" data-on-click="pxRun('start')">Start</button><button class="nck-btn-ghost" data-on-click="pxClear()">Clear paper</button>`;
  }
  return `
    <button class="nck-btn" data-on-click="pxRun('continue')" ${pending || !pxS.extractDone ? "" : "disabled"} title="Finish questions that still need an answer or explanation">Continue${pending ? " (" + pending + ")" : ""}</button>
    <button class="nck-btn-ghost" data-on-click="pxRun('again')" title="Redo answers and explanations for non-approved questions">Run again</button>
    <button class="nck-btn-ghost" data-on-click="pxClear()">Clear paper</button>`;
}



  // ---------- Drug cards / product zips (verify Worker R2) ----------
  function abProductCatalogMerged() {
    const byId = {};
    (AB_PRODUCT_CATALOG || []).forEach(function (p) {
      byId[p.id] = {
        id: p.id,
        key: p.key,
        filename: p.filename,
        priceKES: p.price,
        exists: null,
        size: null,
        uploaded: null,
      };
    });
    (abState.products || []).forEach(function (p) {
      byId[p.id] = Object.assign({}, byId[p.id] || {}, p);
    });
    return Object.keys(byId).map(Number).sort(function (a, b) { return a - b; }).map(function (id) { return byId[id]; });
  }

  async function abLoadProducts() {
    const key = abGetKey();
    const api = (typeof VERIFY_URL === "string" && VERIFY_URL) ? VERIFY_URL.replace(/\/$/, "") : "";
    if (!key) {
      abState.productsStatus = "Unlock admin first (same ADMIN_KEY as AI/NCK). Also set that secret on the verify Worker.";
      abState.products = [];
      if (abState.tab === "products") renderAdminBank();
      return;
    }
    if (!api) {
      abState.productsStatus = "VERIFY_URL missing.";
      if (abState.tab === "products") renderAdminBank();
      return;
    }
    abState.productsStatus = "Loading R2 status…";
    if (abState.tab === "products") renderAdminBank();
    try {
      const res = await fetch(api + "/admin/products", {
        headers: { Authorization: "Bearer " + key },
      });
      const j = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        const hint = j.code === "NO_ADMIN_KEY"
          ? " Add ADMIN_KEY on Cloudflare → verify Worker → Secrets."
          : (j.code === "BAD_KEY" ? " Unlock again with the key that matches verify Worker." : "");
        throw new Error((j.error || ("HTTP " + res.status)) + hint);
      }
      abState.products = j.products || [];
      const missing = abState.products.filter(function (p) { return !p.exists; }).length;
      abState.productsStatus = abState.products.length + " products · " + missing + " missing zip in R2.";
      abLoadCounts();   // fill in the automatic prices (cards x KES 10) without blocking the table
    } catch (e) {
      abState.products = [];
      abState.productsStatus = "R2 status unavailable: " + (e.message || e) + " You can still pick a product below and try upload.";
    }
    if (abState.tab === "products") renderAdminBank();
  }

  /** Automatic prices: ask the verify Worker how many card images each auto-priced zip holds. */
  async function abLoadCounts() {
    const api = (typeof VERIFY_URL === "string" && VERIFY_URL) ? VERIFY_URL.replace(/\/$/, "") : "";
    if (!api) return;
    abState.counts = abState.counts || {};
    const targets = (abState.products || []).filter(function (p) { return p.auto && p.exists; });
    let i = 0;
    async function runner() {
      while (i < targets.length) {
        const p = targets[i++];
        try {
          const r = await fetch(api + "/count-cards?path=" + encodeURIComponent(p.key), { cache: "no-store" });
          if (r.ok) {
            const j = await r.json();
            abState.counts[p.id] = { cards: j.cardCount, price: j.priceKES };
          }
        } catch (e) { /* leave as counting */ }
      }
    }
    await Promise.all([runner(), runner(), runner(), runner()]);
    if (abState.tab === "products") renderAdminBank();
  }
  /** Ask the verify Worker exactly what is inside a product zip (and refresh its cached count). */
  async function abZipCheck(id) {
    const key = abGetKey();
    const api = (typeof VERIFY_URL === "string" && VERIFY_URL) ? VERIFY_URL.replace(/\/$/, "") : "";
    if (!key) { abState.zipInfo = { error: "Unlock admin first." }; renderAdminBank(); return; }
    abState.zipInfo = { loading: true, id: id };
    renderAdminBank();
    try {
      const res = await fetch(api + "/admin/zip-info?id=" + encodeURIComponent(id), { headers: { Authorization: "Bearer " + key } });
      const j = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        abState.zipInfo = { error: (j.error || ("HTTP " + res.status)) + (res.status === 404 ? " (the verify Worker needs the newest version: it has no /admin/zip-info yet)" : "") };
      } else { abState.zipInfo = j; }
    } catch (e) { abState.zipInfo = { error: String(e.message || e) }; }
    renderAdminBank();
  }
  function abZipInfoHTML() {
    const z = abState.zipInfo;
    if (!z) return "";
    if (z.loading) return '<div class="ab-box"><p class="ab-hint">Reading the zip…</p></div>';
    if (z.error) return '<div class="ab-box"><p class="ab-status">' + abEsc(z.error) + "</p></div>";
    if (z.exists === false) return '<div class="ab-box"><h4 style="margin:0 0 8px">Zip check</h4><p class="ab-status">No zip at <code>' + abEsc(z.key) + "</code> in R2. Upload it first (names are case-sensitive).</p></div>";
    const list = function (arr) { return arr && arr.length ? abEsc(arr.join(", ")) : "none"; };
    return '<div class="ab-box"><h4 style="margin:0 0 8px">Zip check · product ' + z.id + "</h4>" +
      '<p class="ab-hint"><code>' + abEsc(z.key) + "</code> · " + Math.round((z.size || 0) / 1024) + " KB" + (z.uploaded ? " · uploaded " + abEsc(z.uploaded) : "") + "</p>" +
      "<p><b>" + z.cards + " card images counted</b> → KES " + z.priceKES + (z.auto ? " (auto price)" : " (this product has a fixed price: " + z.listedPriceKES + ")") + "</p>" +
      (z.note ? '<p class="ab-status">' + abEsc(z.note) + "</p>" : "") +
      '<p class="ab-hint"><b>Counted</b> (png / jpg / webp / gif): ' + list(z.images) + "</p>" +
      '<p class="ab-hint"><b>Not counted</b> (other file types): ' + list(z.others) + "</p>" +
      '<p class="ab-hint">The saved count was cleared, so the shop shows this number on its next load.</p></div>';
  }
  function abPriceLabel(p) {
    if (!p.auto) return "KES " + (p.priceKES != null ? p.priceKES : "");
    if (p.exists === false) return '<span class="ab-hint">auto · needs zip</span>';
    const c = abState.counts && abState.counts[p.id];
    if (c && typeof c.cards === "number") {
      return c.cards > 0
        ? "KES " + c.price + ' <span class="ab-hint">· ' + c.cards + " cards (auto)</span>"
        : "KES " + p.priceKES + ' <span class="ab-hint">· no card images found, listed price used</span>';
    }
    return '<span class="ab-hint">auto · counting…</span>';
  }

  function abProductsHTML() {
    const list = abProductCatalogMerged();
    const pick = abState.productPick;
    const filter = (abState.productFilter || "").trim().toLowerCase();
    const shown = filter
      ? list.filter(function (p) {
          return String(p.id).indexOf(filter) >= 0
            || (p.filename || "").toLowerCase().indexOf(filter) >= 0
            || (p.key || "").toLowerCase().indexOf(filter) >= 0;
        })
      : list;

    const uploadBox =
      '<div class="ab-box">' +
        "<h3>Upload a drug-card zip</h3>" +
        '<p class="ab-hint">1) Choose product · 2) Choose <code>.zip</code> · 3) Upload. Overwrites the file at that product\'s R2 key.</p>' +
        '<div class="ab-row">' +
          '<div><label>Product</label><select id="abProdSelect" data-on-change="abProductPick(Number(this.value))">' +
            '<option value="">Select product…</option>' +
            list.map(function (p) {
              const sel = pick && pick.id === p.id ? " selected" : "";
              return '<option value="' + p.id + '"' + sel + '>' + p.id + " — " + abEsc(p.filename) + "</option>";
            }).join("") +
          "</select></div>" +
          '<div><label>Zip file</label><input type="file" id="abProdFile" accept=".zip,application/zip" /></div>' +
        "</div>" +
        (pick
          ? '<p class="ab-hint">Will write to <code>' + abEsc(pick.key) + "</code> · " + (pick.auto ? "price is worked out automatically from the card images in the zip" : "KES " + (pick.priceKES != null ? pick.priceKES : pick.price || "")) + "</p>"
          : "") +
        '<div class="ab-acts">' +
          '<button type="button" class="nck-btn" data-on-click="abProductUpload()">Upload to R2</button>' +
          '<button type="button" class="nck-btn-ghost" data-on-click="abLoadProducts()">Refresh R2 status</button>' +
        "</div>" +
        '<p class="ab-status" id="abProdStatus"></p>' +
        '<p class="ab-status">' + abEsc(abState.productsStatus || "") + "</p>" +
      "</div>";

    const rows = shown.length
      ? '<table class="ab-table"><thead><tr>' +
          "<th>Id</th><th>File</th><th>R2 key</th><th>Price</th><th>In R2</th><th></th>" +
        "</tr></thead><tbody>" +
        shown.map(function (p) {
          const status = p.exists === true
            ? '<span class="ab-pill">yes' + (p.size != null ? " · " + Math.round(p.size / 1024) + " KB" : "") + "</span>"
            : (p.exists === false
              ? '<span class="ab-pill warn">missing</span>'
              : '<span class="ab-hint">—</span>');
          return "<tr>" +
            "<td><code>" + p.id + "</code></td>" +
            "<td>" + abEsc(p.filename) + "</td>" +
            '<td><code style="font-size:.75rem">' + abEsc(p.key) + "</code></td>" +
            "<td>" + abPriceLabel(p) + "</td>" +
            "<td>" + status + "</td>" +
            '<td><button type="button" class="nck-btn-ghost" data-on-click="abProductPick(' + p.id + ')">Select</button> ' +
            '<button type="button" class="nck-btn-ghost" data-on-click="abZipCheck(' + p.id + ')" title="See what the worker counts inside this zip">Check zip</button>' +
            (p.exists === true
              ? ' <button type="button" class="nck-btn-ghost" data-on-click="abProductDelete(' + p.id + ')" title="Remove this zip from R2 (map entry stays)">Delete zip</button>'
              : "") +
            "</td>" +
          "</tr>";
        }).join("") +
        "</tbody></table>"
      : '<p class="ab-hint">No products match the filter.</p>';

    return (
      '<div class="ab-box">' +
        "<h3>Drug cards &amp; product zips</h3>" +
        '<p class="ab-hint">Upload packs into the <b>verify</b> Worker R2 bucket. The product must already exist in the map (id + key). ' +
        "New products still need a code change for id, price, and catalog <code>ready</code>.</p>" +
        '<label>Filter</label><input type="text" id="abProdFilter" value="' + abEsc(abState.productFilter || "") +
          '" placeholder="Search id, name, or key…" data-on-input="abFilterProducts(this)" />' +
      "</div>" +
      uploadBox +
      abZipInfoHTML() +
      '<div class="ab-box"><h4 style="margin:0 0 10px">All products (' + list.length + ")</h4>" + rows + "</div>"
    );
  }

  /** Filter products without losing the caret in the search box. */
  function abFilterProducts(el) {
    const start = el && typeof el.selectionStart === "number" ? el.selectionStart : null;
    const end = el && typeof el.selectionEnd === "number" ? el.selectionEnd : null;
    abState.productFilter = el ? el.value : (abState.productFilter || "");
    renderAdminBank();
    const again = document.getElementById("abProdFilter");
    if (again) {
      again.focus();
      if (start != null) {
        try { again.setSelectionRange(start, end != null ? end : start); } catch (e) {}
      }
    }
  }

  function abProductPick(id) {
    const p = abProductCatalogMerged().find(function (x) { return x.id === id; });
    if (!p) return;
    abState.productPick = p;
    renderAdminBank();
    setTimeout(function () {
      const el = document.getElementById("abProdFile");
      if (el) el.focus();
    }, 0);
  }

  async function abProductUpload() {
    const key = abGetKey();
    const api = (typeof VERIFY_URL === "string" && VERIFY_URL) ? VERIFY_URL.replace(/\/$/, "") : "";
    const pick = abState.productPick;
    const input = document.getElementById("abProdFile");
    const status = document.getElementById("abProdStatus");
    function say(msg) { if (status) status.textContent = msg; }

    if (!key) { say("Unlock admin first."); return; }
    if (!api) { say("VERIFY_URL missing."); return; }
    if (!pick || !pick.id) { say("Select a product from the list or dropdown."); return; }
    if (!input || !input.files || !input.files[0]) { say("Choose a .zip file."); return; }

    const fd = new FormData();
    fd.append("id", String(pick.id));
    fd.append("file", input.files[0], input.files[0].name);
    say("Uploading " + input.files[0].name + " → " + pick.key + " …");
    try {
      const res = await fetch(api + "/admin/product-upload", {
        method: "POST",
        headers: { Authorization: "Bearer " + key },
        body: fd,
      });
      const j = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        const extra = j.code === "NO_ADMIN_KEY"
          ? " Set ADMIN_KEY on the verify Worker secret settings."
          : "";
        throw new Error((j.error || ("HTTP " + res.status)) + extra);
      }
      say("Uploaded. " + (j.message || (j.key + " · " + Math.round((j.size || 0) / 1024) + " KB")));
      input.value = "";
      await abLoadProducts();
    } catch (e) {
      say("Upload failed: " + (e.message || e));
    }
  }

  async function abProductDelete(id) {
    if (!confirm("Delete the R2 object for product " + id + "? Buyers will lose the file until you upload again.")) return;
    const key = abGetKey();
    const api = (typeof VERIFY_URL === "string" && VERIFY_URL) ? VERIFY_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.productsStatus = "Unlock admin first.";
      renderAdminBank();
      return;
    }
    try {
      const res = await fetch(api + "/admin/product", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify({ id: id }),
      });
      const j = await res.json().catch(function () { return {}; });
      if (!res.ok) throw new Error(j.error || ("HTTP " + res.status));
      if (abState.productPick && Number(abState.productPick.id) === Number(id)) {
        abState.productPick = null;
      }
      if (abState.zipInfo && Number(abState.zipInfo.id) === Number(id)) {
        abState.zipInfo = null;
      }
      await abLoadProducts();
    } catch (e) {
      abState.productsStatus = "Delete failed: " + (e.message || e);
      renderAdminBank();
    }
  }

function pxHTML(){
  pxCss();
  const p = pxS.paper;
  return `
    <div class="px-box">
      <h3>Paper extractor</h3>
      <p class="px-hint">Upload a past paper. The AI reads the questions, chooses the correct answer twice independently (the second time with the options in reverse order), writes an explanation and audits it. Anything doubtful is flagged for you. Approved questions are published as a <b>Past paper</b>. This does not touch the question generator.</p>
      ${pxS.restored ? `<p class="px-hint" style="color:#7a5316"><b>Your earlier work on this paper was restored.</b> Press <b>Continue</b> to finish incomplete items, <b>Run again</b> to redo non-approved ones, or Clear paper to start fresh.</p>` : ""}
    </div>
    <div class="px-box">
      <h3>1. The paper</h3>
      <div class="px-grid">
        <div><label for="pxTitle">Title (shown to students)</label><input id="pxTitle" value="${abEsc(p.title)}" placeholder="KRCHN Nov 2023 Paper 1"></div>
        <div><label for="pxYear">Year</label><input id="pxYear" value="${abEsc(p.year)}" placeholder="2023"></div>
        <div><label for="pxCadre">Cadre</label><select id="pxCadre"><option ${p.cadre === "KRCHN" ? "selected" : ""}>KRCHN</option><option ${p.cadre === "BScN" ? "selected" : ""}>BScN</option></select></div>
        <div><label for="pxMin">Minutes (optional)</label><input id="pxMin" value="${abEsc(p.minutes)}" placeholder="auto"></div>
        <div><label for="pxAccess">Access</label><select id="pxAccess"><option value="paid" ${p.access === "paid" ? "selected" : ""}>Paid</option><option value="free" ${p.access === "free" ? "selected" : ""}>Free</option></select></div>
        <div><label for="pxImprove">Better wording</label><select id="pxImprove"><option value="off" ${pxS.improve === "off" ? "selected" : ""}>Off (keep the paper's wording)</option><option value="suggest" ${pxS.improve === "suggest" ? "selected" : ""}>Suggest (I approve each)</option><option value="apply" ${pxS.improve === "apply" ? "selected" : ""}>Apply automatically</option></select></div>
        <div><label for="pxTier">AI quality</label><select id="pxTier"><option value="standard" ${pxS.tier === "standard" ? "selected" : ""}>Best (more accurate, costs more)</option><option value="economy" ${pxS.tier === "economy" ? "selected" : ""}>Economy (cheaper)</option></select></div>
        <div style="min-width:220px">
          <label>Preferred Bloom <span style="font-weight:500;color:var(--ink-70)">(tick any)</span></label>
          <div style="margin:4px 0 8px">${["remember", "understand", "apply", "analyze", "evaluate"].map(b => {
            const on = (Array.isArray(pxS.preferredBlooms) ? pxS.preferredBlooms : (pxS.preferredBloom ? [pxS.preferredBloom] : [])).indexOf(b) >= 0;
            const lab = ({ remember: "Recall", understand: "Understanding", apply: "Application", analyze: "Analysis", evaluate: "Evaluation" })[b];
            return `<label style="display:inline-flex;align-items:center;gap:5px;margin:0 10px 6px 0;font-weight:500;font-size:.84rem;cursor:pointer"><input type="checkbox" name="pxBloom" value="${b}"${on ? " checked" : ""}> ${lab}</label>`;
          }).join("")}</div>
        </div>
        <div style="min-width:180px">
          <label>Preferred difficulty <span style="font-weight:500;color:var(--ink-70)">(tick any)</span></label>
          <div style="margin:4px 0 8px">${["easy", "medium", "hard"].map(d => {
            const on = (Array.isArray(pxS.preferredDifficulties) ? pxS.preferredDifficulties : (pxS.preferredDifficulty ? [pxS.preferredDifficulty] : [])).indexOf(d) >= 0;
            return `<label style="display:inline-flex;align-items:center;gap:5px;margin:0 10px 6px 0;font-weight:500;font-size:.84rem;cursor:pointer"><input type="checkbox" name="pxDifficulty" value="${d}"${on ? " checked" : ""}> ${d.charAt(0).toUpperCase() + d.slice(1)}</label>`;
          }).join("")}</div>
        </div>
      </div>
      <p class="px-hint">Preferred Bloom / difficulty are <b>optional last-resort</b> only if rules + AI cannot tag an item. After extract, questions are classified automatically (rules first, AI for unclear). Use <b>Classify missing tags</b> / <b>Re-classify all tags</b> in the review bar anytime.</p>
      <label for="pxFile" style="margin-top:8px">Upload PDF, Word or text file(s). You can add the answer key as a second file.</label>
      <input type="file" id="pxFile" multiple accept=".pdf,.docx,.txt,.md" data-on-change="pxOnFiles(this)">
      <p class="px-hint" id="pxFileStatus">${pxS.fileNotes.slice(-4).map(abEsc).join("<br>")}</p>
      <label for="pxText">…or paste the paper text here</label>
      <textarea id="pxText" data-on-change="pxReadForm();pxSave()" placeholder="Paste the questions (and the answer key if you have one)">${abEsc(pxS.text)}</textarea>
      <p class="px-hint">Only papers you have permission to use should be uploaded. Scanned (image-only) PDFs cannot be read; use a text version.</p>
      <div class="px-row" id="pxBtns">${pxBtnsHTML()}</div>
    </div>
    <div class="px-box"><h3>2. Progress</h3><div id="pxProg">${pxProgHTML()}</div></div>
    <div id="pxReview">${pxReviewHTML()}</div>`;
}
