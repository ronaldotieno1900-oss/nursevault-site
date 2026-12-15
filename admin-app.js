  // ---- Config (same workers as the main site) ----
  const AUTH_URL = "https://accounts.nursevault.co.ke";
  const NCK_EXPLAIN_URL = "https://ai.nursevault.co.ke";
  const NCK_BANK_API_URL = "https://nck.nursevault.co.ke";
  const VERIFY_URL = "https://verify.nursevault.co.ke";
  // Built-in product catalog (same ids/keys as verify PRODUCT_FILE_MAP). Lets upload UI work even if /admin/products fails.
  const AB_PRODUCT_CATALOG = [
    {id:201,price:200,key:'flashcards/respiratory.zip',filename:'Respiratory Flashcards.zip'},
    {id:101,price:60,key:'drug-cards/beta-blockers.zip',filename:'Beta-Blockers Drug Cards.zip'},
    {id:102,price:120,key:'drug-cards/ACE Inhibitors & ARBs.zip',filename:'ACE Inhibitors & ARBs Drug Cards.zip'},
    {id:103,price:60,key:'drug-cards/Calcium Channel Blockers.zip',filename:'Calcium Channel Blockers Drug Cards.zip'},
    {id:116,price:100,key:'drug-cards/Diuretics.zip',filename:'Diuretics Drug Cards.zip'},
    {id:104,price:60,key:'drug-cards/Penicillins.zip',filename:'Penicillins Drug Cards.zip'},
    {id:105,price:60,key:'drug-cards/Cephalosporins.zip',filename:'Cephalosporins Drug Cards.zip'},
    {id:106,price:60,key:'drug-cards/Macrolides & Other Antibiotics.zip',filename:'Macrolides & Other Antibiotics Drug Cards.zip'},
    {id:107,price:70,key:'drug-cards/Quinolones, Aminoglycosides & Tetracyclines.zip',filename:'Quinolones Aminoglycosides & Tetracyclines Drug Cards.zip'},
    {id:108,price:90,key:'drug-cards/nsaids.zip',filename:'NSAIDs Drug Cards.zip'},
    {id:109,price:100,key:'drug-cards/opioids.zip',filename:'Opioids Drug Cards.zip'},
    {id:110,price:80,key:'drug-cards/Antidiabetics.zip',filename:'Antidiabetics Drug Cards.zip'},
    {id:111,price:50,key:'drug-cards/Respiratory.zip',filename:'Respiratory Drug Cards.zip'},
    {id:112,price:50,key:'drug-cards/Gastrointestinal.zip',filename:'Gastrointestinal Drug Cards.zip'},
    {id:113,price:60,key:'drug-cards/CNS.zip',filename:'CNS Drug Cards.zip'},
    {id:114,price:120,key:'drug-cards/Anticoagulants & Antiplatelets.zip',filename:'Anticoagulants & Antiplatelets Drug Cards.zip'},
    {id:115,price:600,key:'drug-cards/Complete Bundle.zip',filename:'Complete Bundle Drug Cards.zip'},
    {id:1011,price:40,key:'drug-cards/subclasses/beta-blockers--cardioselective.zip',filename:'Beta-Blockers - Cardioselective (beta-1) Drug Cards.zip'},
    {id:1012,price:30,key:'drug-cards/subclasses/beta-blockers--non-selective-mixed.zip',filename:'Beta-Blockers - Non-selective and mixed (alpha--beta-) Drug Cards.zip'},
    {id:1021,price:60,key:'drug-cards/subclasses/ace-inhibitors-and-arbs--ace-inhibitors.zip',filename:'ACE Inhibitors and ARBs - ACE inhibitors Drug Cards.zip'},
    {id:1022,price:60,key:'drug-cards/subclasses/ace-inhibitors-and-arbs--arbs.zip',filename:'ACE Inhibitors and ARBs - ARBs (angiotensin receptor blockers) Drug Cards.zip'},
    {id:1031,price:40,key:'drug-cards/subclasses/calcium-channel-blockers--dihydropyridines.zip',filename:'Calcium Channel Blockers - Dihydropyridines Drug Cards.zip'},
    {id:1032,price:30,key:'drug-cards/subclasses/calcium-channel-blockers--non-dihydropyridines.zip',filename:'Calcium Channel Blockers - Non-dihydropyridines Drug Cards.zip'},
    {id:1161,price:30,key:'drug-cards/subclasses/diuretics--loop-diuretics.zip',filename:'Diuretics - Loop diuretics Drug Cards.zip'},
    {id:1162,price:20,key:'drug-cards/subclasses/diuretics--thiazides.zip',filename:'Diuretics - Thiazide and thiazide-like Drug Cards.zip'},
    {id:1163,price:30,key:'drug-cards/subclasses/diuretics--potassium-sparing.zip',filename:'Diuretics - Potassium-sparing Drug Cards.zip'},
    {id:1164,price:20,key:'drug-cards/subclasses/diuretics--osmotic-and-ca-inhibitors.zip',filename:'Diuretics - Osmotic and carbonic anhydrase inhibitors Drug Cards.zip'},
    {id:1041,price:30,key:'drug-cards/subclasses/penicillins--narrow-spectrum.zip',filename:'Penicillins - Narrow-spectrum penicillins Drug Cards.zip'},
    {id:1042,price:30,key:'drug-cards/subclasses/penicillins--broad-spectrum.zip',filename:'Penicillins - Broad-spectrum penicillins Drug Cards.zip'},
    {id:1051,price:30,key:'drug-cards/subclasses/cephalosporins--first-second-generation.zip',filename:'Cephalosporins - 1st and 2nd generation Drug Cards.zip'},
    {id:1052,price:30,key:'drug-cards/subclasses/cephalosporins--third-fourth-generation.zip',filename:'Cephalosporins - 3rd and 4th generation Drug Cards.zip'},
    {id:1061,price:30,key:'drug-cards/subclasses/macrolides-and-other-antibiotics--macrolides.zip',filename:'Macrolides and Other Antibiotics - Macrolides Drug Cards.zip'},
    {id:1062,price:30,key:'drug-cards/subclasses/macrolides-and-other-antibiotics--related-antibiotics.zip',filename:'Macrolides and Other Antibiotics - Related antibiotics Drug Cards.zip'},
    {id:1071,price:20,key:'drug-cards/subclasses/quinolones-aminoglycosides-and-tetracyclines--aminoglycosides.zip',filename:'Quinolones, Aminoglycosides and Tetracyclines - Aminoglycosides Drug Cards.zip'},
    {id:1072,price:20,key:'drug-cards/subclasses/quinolones-aminoglycosides-and-tetracyclines--tetracyclines.zip',filename:'Quinolones, Aminoglycosides and Tetracyclines - Tetracyclines Drug Cards.zip'},
    {id:1073,price:30,key:'drug-cards/subclasses/quinolones-aminoglycosides-and-tetracyclines--quinolones.zip',filename:'Quinolones, Aminoglycosides and Tetracyclines - Quinolones Drug Cards.zip'},
    {id:1081,price:30,key:'drug-cards/subclasses/nsaids--salicylate-propionic.zip',filename:'NSAIDs - Salicylate and propionic acids Drug Cards.zip'},
    {id:1082,price:40,key:'drug-cards/subclasses/nsaids--acetic-acid-fenamate.zip',filename:'NSAIDs - Acetic acid and fenamate NSAIDs Drug Cards.zip'},
    {id:1083,price:20,key:'drug-cards/subclasses/nsaids--cox-2.zip',filename:'NSAIDs - COX-2 selective and preferential Drug Cards.zip'},
    {id:1091,price:30,key:'drug-cards/subclasses/opioids--weak-opioids.zip',filename:'Opioids - Weak opioids Drug Cards.zip'},
    {id:1092,price:50,key:'drug-cards/subclasses/opioids--strong-opioids.zip',filename:'Opioids - Strong opioids Drug Cards.zip'},
    {id:1093,price:20,key:'drug-cards/subclasses/opioids--partial-agonists-antagonists.zip',filename:'Opioids - Partial agonists and antagonists Drug Cards.zip'},
    {id:1101,price:50,key:'drug-cards/subclasses/antidiabetics--oral-antidiabetics.zip',filename:'Antidiabetics - Oral antidiabetics Drug Cards.zip'},
    {id:1102,price:30,key:'drug-cards/subclasses/antidiabetics--insulins.zip',filename:'Antidiabetics - Insulins Drug Cards.zip'},
    {id:1111,price:30,key:'drug-cards/subclasses/respiratory--bronchodilators.zip',filename:'Respiratory - Bronchodilators Drug Cards.zip'},
    {id:1112,price:20,key:'drug-cards/subclasses/respiratory--preventers.zip',filename:'Respiratory - Preventers and anti-inflammatory Drug Cards.zip'},
    {id:1121,price:20,key:'drug-cards/subclasses/gastrointestinal--acid-suppression.zip',filename:'Gastrointestinal - Acid suppression Drug Cards.zip'},
    {id:1122,price:30,key:'drug-cards/subclasses/gastrointestinal--antiemetics-bowel.zip',filename:'Gastrointestinal - Antiemetics and bowel agents Drug Cards.zip'},
    {id:1131,price:40,key:'drug-cards/subclasses/cns--anticonvulsants-sedatives.zip',filename:'CNS - Anticonvulsants and sedatives Drug Cards.zip'},
    {id:1132,price:20,key:'drug-cards/subclasses/cns--antidepressants.zip',filename:'CNS - Antidepressants Drug Cards.zip'},
    {id:1141,price:30,key:'drug-cards/subclasses/anticoagulants-and-antiplatelets--parenteral-anticoagulants.zip',filename:'Anticoagulants and Antiplatelets - Parenteral anticoagulants Drug Cards.zip'},
    {id:1142,price:40,key:'drug-cards/subclasses/anticoagulants-and-antiplatelets--oral-anticoagulants.zip',filename:'Anticoagulants and Antiplatelets - Oral anticoagulants Drug Cards.zip'},
    {id:1143,price:50,key:'drug-cards/subclasses/anticoagulants-and-antiplatelets--antiplatelets.zip',filename:'Anticoagulants and Antiplatelets - Antiplatelets Drug Cards.zip'}
  ];


  // Stubs so topic/group helpers work without the full SPA
  let catalog = [];
  let nckBank = { sets: [] };
  function parseCadreSubject(name) {
    return { subject: String(name || "").replace(/^[^—–-]+[—–-]\s*/, "").trim() };
  }
  function setPage() {}
  function renderSideNav() {}

  // ---------- Admin question builder (#/admin-bank) — not in main nav ----------
  const AB_KEY = "nv_admin_key";
  let abState = { questions: [], status: "", tab: "overview", banks: null, banksStatus: "", products: null, productsStatus: "", productPick: null };

  // Admin key lives in memory only (never in sessionStorage/localStorage), so an injected
  // script can't read it from storage. Reloading the page requires unlocking again.
  let abMemKey = "";
  function abGetKey(){ return abMemKey; }
  function abSetKey(k){ abMemKey = String(k || ""); }
  function abClearKey(){ abMemKey = ""; }
  try { sessionStorage.removeItem(AB_KEY); } catch(e){}  // purge any key saved by older versions

  function openAdminBankPage(){
    renderAdminBank();
    window.scrollTo(0, 0);
  }

  function abSetTab(tab){
    abSaveForm();
    abState.tab = tab || "overview";
    renderAdminBank();
    if (tab === "overview") abRefreshOverview();
    if (tab === "banks") { abLoadBanksCatalog(); abLoadBankFiles(); }
    if (tab === "r2pub") { abLoadBankFiles(); if (abState.r2) setTimeout(abR2RenderPreview, 0); }
    if (tab === "flags") abLoadFlags();
    if (tab === "errors") abLoadErrors();
    if (tab === "users") abLoadUsers();
    if (tab === "reviews") abLoadReviews();
    if (tab === "products") abLoadProducts();
  }

  function abEsc(s){
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  /** Safe JS string literal for use inside an HTML double-quoted data-on-click="…". */
  function abJsArg(s){
    // JSON string literal, HTML-attribute-safe (quotes, &, <, > entity-encoded) so it can sit
    // inside data-on-click="..." and survive the browser's attribute decoding intact.
    return abEsc(JSON.stringify(String(s == null ? "" : s)));
  }

  function abTopicList(){
    const base = [
      "Human Anatomy & Physiology",
      "Medical-Surgical Nursing",
      "Clinical Pharmacology & Therapeutics",
      "Maternal and Newborn Health / Midwifery",
      "Community Health Nursing",
      "Pediatric Nursing / Child Health",
      "Mental Health & Psychiatric Nursing",
      "Medical Microbiology & Immunology",
      "Fundamentals of Nursing (Theory & Practicum)",
      "Clinical Pathology",
      "Human Nutrition & Dietetics",
      "Nursing Research & Biostatistics",
      "Health Services Management & Leadership",
      "Psychology & Sociology",
      "Nursing Education & Curriculum"
    ];
    const extra = [];
    try {
      if (typeof catalog !== "undefined" && catalog) {
        const parent = catalog.find(p => p.id === "nck-prep-parent");
        if (parent && parent.subItems) {
          parent.subItems.forEach(it => {
            const sub = (typeof parseCadreSubject === "function")
              ? parseCadreSubject(it.name).subject
              : String(it.name || "").replace(/^[^—–-]+[—–-]\s*/, "").trim();
            if (sub && !base.includes(sub) && !extra.includes(sub)) extra.push(sub);
          });
        }
      }
      if (typeof nckBank !== "undefined" && nckBank && Array.isArray(nckBank.sets)) {
        nckBank.sets.forEach(s => {
          if (s.subject && !base.includes(s.subject) && !extra.includes(s.subject)) extra.push(s.subject);
        });
      }
    } catch (e) {}
    return base.concat(extra.sort());
  }

  /** Groups the bank loader understands (topic sets use group; "General" is default). */
  function abGroupList(){
    return [
      "General",
      "Cardiovascular",
      "Respiratory",
      "Gastrointestinal",
      "Renal / Urinary",
      "Endocrine",
      "Neurological",
      "Musculoskeletal",
      "Integumentary",
      "Haematology / Oncology",
      "Infection & Immunity",
      "Emergency / Critical care",
      "Antenatal",
      "Intrapartum / Labour",
      "Postnatal & Newborn",
      "Family planning & Gynaecology",
      "IMCI & Child health",
      "Immunisation (KEPI)",
      "HIV / TB / Malaria",
      "Mental health",
      "Community & PHC",
      "Pharmacology & calculations",
      "Nursing process & fundamentals",
      "Ethics, law & scope",
      "Leadership & management",
      "Research & biostatistics"
    ];
  }

  function abCheckedValues(name){
    const out = [];
    document.querySelectorAll('input[name="' + name + '"]:checked').forEach(function (el) {
      if (el.value) out.push(el.value);
    });
    return out;
  }

  function abSaveForm(){
    try {
      const cadres = abCheckedValues("abCadre");
      const blooms = abCheckedValues("abBloom");
      const diffs = abCheckedValues("abDifficulty");
      abState.form = {
        cadre: cadres[0] || "KRCHN",
        cadres: cadres.length ? cadres : ["KRCHN"],
        topic: (document.getElementById("abTopic") || {}).value || "",
        group: (document.getElementById("abGroup") || {}).value || "General",
        count: (document.getElementById("abCount") || {}).value || "8",
        bloom: blooms[0] || "",
        blooms: blooms,
        difficulty: diffs[0] || "",
        difficulties: diffs,
        source: (document.getElementById("abSource") || {}).value || ""
      };
    } catch (e) {}
  }

  function renderAdminBank(){
    const root = document.getElementById("adminBankRoot");
    if (!root) return;
    const key = abGetKey();
    if (!key) {
      root.innerHTML = `
        <div class="ab-box">
          <p class="ab-hint">Enter the same secret you set as <code>ADMIN_KEY</code> on the AI Worker and NCK Worker (Cloudflare → Variables → Secret).</p>
          <label for="abKey">Admin key</label>
          <input type="password" id="abKey" autocomplete="current-password" placeholder="Admin key" />
          <button type="button" class="nck-btn" id="abUnlockBtn" data-on-click="abUnlock()">Unlock</button>
          <p class="ab-status" id="abStatus">${abState.status ? abEsc(abState.status) : ""}</p>
        </div>`;
      return;
    }
    const tab = abState.tab || "builder";
    const tabs = [
      ["overview", "Overview"],
      ["builder", "Question builder"],
      ["paper", "Paper extractor"],
      ["banks", "Banks"],
      ["r2pub", "R2 publisher"],
      ["products", "Drug cards"],
      ["flags", "Flags"],
      ["errors", "Errors"],
      ["users", "Users"],
      ["reviews", "Reviews"],
      ["status", "Site status"],
      ["tools", "Tools"]
    ];
    root.innerHTML = `
      <div class="ab-tabs" role="tablist">
        ${tabs.map(([id, label]) =>
          `<button type="button" class="ab-tab ${tab === id ? "on" : ""}" data-on-click="abSetTab(${abJsArg(id)})">${label}</button>`
        ).join("")}
        <button type="button" class="ab-tab" data-on-click="abLock()" title="Lock admin">Lock</button>
      </div>
      <div id="abTabPanel"></div>`;
    const panel = document.getElementById("abTabPanel");
    if (!panel) return;
    if (tab === "overview") panel.innerHTML = abOverviewHTML();
    else if (tab === "banks") panel.innerHTML = abBanksHTML();
    else if (tab === "r2pub") panel.innerHTML = abR2HTML();
    else if (tab === "products") panel.innerHTML = abProductsHTML();
    else if (tab === "flags") panel.innerHTML = abFlagsHTML();
    else if (tab === "errors") panel.innerHTML = abErrorsHTML();
    else if (tab === "users") panel.innerHTML = abUsersHTML();
    else if (tab === "reviews") panel.innerHTML = abReviewsHTML();
    else if (tab === "status") panel.innerHTML = abStatusHTML();
    else if (tab === "tools") panel.innerHTML = abToolsHTML();
    else if (tab === "paper") panel.innerHTML = pxHTML();
    else panel.innerHTML = abBuilderHTML();
  }

  function abBuilderHTML(){
    const topics = abTopicList();
    const groups = abGroupList();
    const f = abState.form || {};
    const qs = abState.questions || [];
    const topicOpts = topics.map(t => `<option value="${abEsc(t)}"${f.topic === t ? " selected" : ""}>${abEsc(t)}</option>`).join("");
    const groupOpts = groups.map(g => `<option value="${abEsc(g)}"${(f.group || "General") === g ? " selected" : ""}>${abEsc(g)}</option>`).join("");
    const counts = [5, 8, 10, 12, 15, 20];
    const countOpts = counts.map(n => `<option value="${n}"${String(f.count || "8") === String(n) ? " selected" : ""}>${n}</option>`).join("");
    const cadres = Array.isArray(f.cadres) && f.cadres.length ? f.cadres : [f.cadre || "KRCHN"];
    const blooms = Array.isArray(f.blooms) ? f.blooms : (f.bloom ? [f.bloom] : []);
    const diffs = Array.isArray(f.difficulties) ? f.difficulties : (f.difficulty ? [f.difficulty] : []);
    const bloomLabels = { remember: "Recall", understand: "Understanding", apply: "Application", analyze: "Analysis", evaluate: "Evaluation" };
    const chk = (name, value, on) => `<label style="display:inline-flex;align-items:center;gap:5px;margin:0 10px 6px 0;font-weight:500;font-size:.84rem;cursor:pointer"><input type="checkbox" name="${name}" value="${value}"${on ? " checked" : ""}> ${bloomLabels[value] || value}</label>`;
    return `
      <div class="ab-box">
        <p class="ab-status" style="color:var(--green-dark);font-weight:600;margin:0 0 12px">✓ Admin unlocked.</p>
        <p class="ab-hint">Paste or upload study notes / guidelines. Generation is source-only: each draft needs an exact source quote and must pass independent answer, explanation and wording checks. Questions are original practice items, not official NCK questions. Review each draft before downloading or publishing to R2.</p>
        <div class="ab-row">
          <div>
            <label>Cadre <span style="font-weight:500;color:var(--ink-70)">(tick one or both)</span></label>
            <div style="margin:4px 0 10px">
              ${["KRCHN","BScN"].map(c => `<label style="display:inline-flex;align-items:center;gap:5px;margin:0 12px 6px 0;font-weight:500;font-size:.84rem;cursor:pointer"><input type="checkbox" name="abCadre" value="${c}"${cadres.indexOf(c) >= 0 ? " checked" : ""}> ${c}</label>`).join("")}
            </div>
          </div>
          <div>
            <label for="abTopic">Topic / unit</label>
            <select id="abTopic">${topicOpts}</select>
          </div>
          <div>
            <label for="abGroup">Group / sub-topic</label>
            <select id="abGroup">${groupOpts}</select>
          </div>
          <div>
            <label for="abCount">How many</label>
            <select id="abCount">${countOpts}</select>
          </div>
        </div>
        <div class="ab-row" style="margin-top:4px">
          <div style="flex:1.4;min-width:220px">
            <label>Bloom levels <span style="font-weight:500;color:var(--ink-70)">(tick any; leave all off = mixed)</span></label>
            <div style="margin:4px 0 10px">
              ${["remember", "understand", "apply", "analyze", "evaluate"].map(b => chk("abBloom", b, blooms.indexOf(b) >= 0)).join("")}
            </div>
          </div>
          <div style="flex:1;min-width:180px">
            <label>Difficulty <span style="font-weight:500;color:var(--ink-70)">(tick any; leave all off = mixed)</span></label>
            <div style="margin:4px 0 10px">
              ${["easy", "medium", "hard"].map(d => `<label style="display:inline-flex;align-items:center;gap:5px;margin:0 12px 6px 0;font-weight:500;font-size:.84rem;cursor:pointer"><input type="checkbox" name="abDifficulty" value="${d}"${diffs.indexOf(d) >= 0 ? " checked" : ""}> ${d.charAt(0).toUpperCase() + d.slice(1)}</label>`).join("")}
            </div>
          </div>
        </div>
        <p class="ab-hint" style="margin-top:0">Tick several Bloom levels and difficulties to target a mix. The generator still only writes items the source can support, and tags each draft. If both cadres are ticked, BScN writing standard is used and drafts are tagged for the cadres you selected.</p>
        <label for="abSource">Source text</label>
        <textarea id="abSource" placeholder="Paste notes, or upload a file below…">${abEsc(f.source || "")}</textarea>
        <div class="ab-row" style="margin-top:10px;align-items:end">
          <div style="flex:1">
            <label for="abFile">Or upload a file</label>
            <input type="file" id="abFile" accept=".txt,.md,.text,.csv,.json,.pdf,.docx,.pptx,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation"
              data-on-change="abLoadFile(this)" />
            <p class="ab-hint" style="margin:6px 0 0;font-size:.85rem">Supports <b>.txt</b>, <b>.md</b>, <b>.pdf</b>, and <b>.docx</b>. Large or scanned PDFs may need paste instead.</p>
          </div>
        </div>
        <div class="ab-acts">
          <button type="button" class="nck-btn" id="abGenBtn" data-on-click="abGenerate()">Generate questions</button>
        </div>
        <p class="ab-status" id="abStatus">${abState.status ? abEsc(abState.status) : ""}</p>
        <div id="abBusy" class="ab-status" style="display:none;font-weight:600"></div>
      </div>
      <div id="abReview">${qs.length ? abReviewHTML(qs) : ""}</div>`;
  }




  function abOverviewHTML(){
    const banksN = Array.isArray(abState.banks) ? abState.banks.length : "—";
    const flagsN = Array.isArray(abState.flags) ? abState.flags.length : "—";
    const errN = Array.isArray(abState.errors) ? abState.errors.length : "—";
    const snap = abState.usersSnap;
    const usersN = snap && snap.ok ? (snap.users || 0) : "—";
    const subsN = snap && snap.ok ? (snap.activeSubscriptions || 0) : "—";
    const drafts = (abState.questions || []).length;
    const accepted = (abState.questions || []).filter(q => q._status === "accepted").length;
    return `<div class="ab-box">
      <p class="ab-hint">At-a-glance controls for NurseVault. Use the tabs for detail. Click <b>Refresh overview</b> to pull live numbers.</p>
      <div class="ab-row" style="margin:12px 0">
        <div class="ab-box" style="flex:1;margin:0;cursor:pointer" data-on-click="abSetTab('banks')"><b>${abEsc(banksN)}</b><br><span class="ab-hint">Bank sets</span></div>
        <div class="ab-box" style="flex:1;margin:0;cursor:pointer" data-on-click="abSetTab('flags')"><b>${abEsc(flagsN)}</b><br><span class="ab-hint">Flags</span></div>
        <div class="ab-box" style="flex:1;margin:0;cursor:pointer" data-on-click="abSetTab('errors')"><b>${abEsc(errN)}</b><br><span class="ab-hint">Errors</span></div>
        <div class="ab-box" style="flex:1;margin:0;cursor:pointer" data-on-click="abSetTab('users')"><b>${abEsc(usersN)}</b><br><span class="ab-hint">Accounts</span></div>
        <div class="ab-box" style="flex:1;margin:0;cursor:pointer" data-on-click="abSetTab('users')"><b>${abEsc(subsN)}</b><br><span class="ab-hint">Active subs</span></div>
      </div>
      <p class="ab-hint">Builder drafts this session: <b>${drafts}</b> · accepted: <b>${accepted}</b></p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abRefreshOverview()">Refresh overview</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abSetTab('builder')">Question builder</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abGoHash('#/nck-prep')">Open NCK Prep</button>
      </div>
      <p class="ab-status" id="abOverviewStatus">${abEsc(abState.overviewStatus || "")}</p>
    </div>`;
  }

  async function abRefreshOverview(){
    abState.overviewStatus = "Refreshing…";
    const el = document.getElementById("abOverviewStatus");
    if (el) el.textContent = abState.overviewStatus;
    await Promise.all([
      abLoadBanksCatalog(true).catch(function(){}),
      abLoadFlags().catch(function(){}),
      abLoadErrors().catch(function(){}),
      abLoadUsers().catch(function(){})
    ]);
    abState.overviewStatus = "Updated " + new Date().toLocaleString();
    if (abState.tab === "overview") renderAdminBank();
  }


  function abStatusHTML(){
    const explain = (typeof NCK_EXPLAIN_URL === "string" && NCK_EXPLAIN_URL) ? NCK_EXPLAIN_URL : "(not set)";
    const bank = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL : "(not set)";
    const auth = (typeof AUTH_URL === "string" && AUTH_URL) ? AUTH_URL : "(not set)";
    const items = [
      ["Admin session", abGetKey() ? "Unlocked in this browser tab" : "Locked"],
      ["AI Worker URL", explain],
      ["NCK Bank API URL", bank],
      ["Accounts URL", auth],
      ["Publish to R2", "NCK Worker /publish-bank + ADMIN_KEY"],
      ["Bank file edit", "Admin · Banks → Refresh files → Edit questions"],
      ["Flags", "NCK Prep Flag → Admin · Flags (status / note / dismiss)"],
      ["Errors", "Failed generate/publish → Admin · Errors"],
      ["Users / subs", "Accounts /admin/snapshot → Admin · Users"],
      ["Student visibility", "This page is only at #/admin-bank (not in main menu)"]
    ];
    return `<div class="ab-box">
      <p class="ab-hint">Deployment checklist. Open Worker URLs to confirm they respond. Use the same <code>ADMIN_KEY</code> secret on AI, NCK, and Accounts workers.</p>
      <ul class="ab-check">
        ${items.map(([k,v]) => `<li><span class="ok">•</span><div><b>${abEsc(k)}</b><br><span class="ab-hint">${abEsc(v)}</span></div></li>`).join("")}
      </ul>
      <div class="ab-acts" style="margin-top:14px">
        <button type="button" class="nck-btn-ghost" data-on-click="abOpenWorker('explain')">Open AI Worker</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abOpenWorker('bank','/health')">NCK /health</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abOpenWorker('accounts')">Accounts Worker</button>
      </div>
      <p class="ab-status" id="abStatus"></p>
    </div>`;
  }

  function abToolsHTML(){
    const drafts = (abState.questions || []).length;
    const accepted = (abState.questions || []).filter(q => q._status === "accepted").length;
    return `<div class="ab-box">
      <p class="ab-hint">Session helpers. These do not delete R2 files or student accounts.</p>
      <p class="ab-hint">Builder drafts: <b>${drafts}</b> · accepted: <b>${accepted}</b></p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abGoHash('#/nck-prep')">Open NCK Prep</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abSetTab('builder')">Question builder</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abSetTab('banks')">Banks editor</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abClearDrafts()">Clear question drafts</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abExport()">Download accepted JSON</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abRefreshOverview()">Refresh overview data</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abLock()">Lock admin</button>
      </div>
      <p class="ab-hint" style="margin-top:16px">Tip: after publishing or saving a bank file, use <b>Force Worker reload</b> on the Banks tab so NCK Prep picks up changes quickly.</p>
      <p class="ab-status" id="abStatus">${abState.status ? abEsc(abState.status) : ""}</p>
    </div>`;
  }

  function abLogError(message, detail, source){
    try {
      const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL && !NCK_BANK_API_URL.includes("REPLACE"))
        ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
      if (!api || !message) return;
      fetch(api + "/log-error", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, abGetKey() ? { "Authorization": "Bearer " + abGetKey() } : {}),
        body: JSON.stringify({
          message: String(message).slice(0, 500),
          detail: String(detail || "").slice(0, 400),
          source: source || "admin",
          path: (location && location.hash) || ""
        })
      }).catch(function(){});
    } catch (e) {}
  }

  function abErrorsHTML(){
    const st = abState.errorsStatus || "Open this tab to load errors…";
    const rows = abState.errors || [];
    let body = `<p class="ab-status" id="abErrorsStatus">${abEsc(st)}</p>`;
    if (rows.length) {
      body += `<div style="overflow-x:auto"><table class="ab-table">
        <thead><tr><th>When</th><th>Source</th><th>Message</th></tr></thead>
        <tbody>
        ${rows.map(r => `<tr>
          <td style="white-space:nowrap;font-size:.8rem">${abEsc((r.at || "").replace("T"," ").slice(0,19))}</td>
          <td>${abEsc(r.source || "—")}</td>
          <td>${abEsc(r.message || "")}${r.detail ? `<br><span class="ab-hint">${abEsc(String(r.detail).slice(0,180))}</span>` : ""}</td>
        </tr>`).join("")}
        </tbody></table></div>`;
    } else if (abState.errorsLoaded) {
      body += `<p class="ab-hint">No errors logged yet. Failed generates and similar issues will appear here.</p>`;
    }
    return `<div class="ab-box">
      <p class="ab-hint">Recent client/server issues reported to the NCK Worker (last ~150).</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abLoadErrors(true)">Refresh errors</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abClearErrors()">Clear log</button>
      </div>
      ${body}
    </div>`;
  }

  async function abLoadErrors(){
    abState.errorsStatus = "Loading…";
    const el = document.getElementById("abErrorsStatus");
    if (el) el.textContent = abState.errorsStatus;
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.errors = [];
      abState.errorsLoaded = true;
      abState.errorsStatus = !api ? "NCK_BANK_API_URL missing." : "Unlock admin first.";
      if (abState.tab === "errors") renderAdminBank();
      return;
    }
    try {
      const r = await fetch(api + "/admin/errors", { headers: { "Authorization": "Bearer " + key } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.errors = [];
        abState.errorsStatus = data.error || ("HTTP " + r.status);
      } else {
        abState.errors = Array.isArray(data.errors) ? data.errors : [];
        abState.errorsStatus = "Loaded " + abState.errors.length + " error(s).";
      }
      abState.errorsLoaded = true;
    } catch (e) {
      abState.errors = [];
      abState.errorsLoaded = true;
      abState.errorsStatus = "Could not load: " + (e && e.message ? e.message : "error");
    }
    if (abState.tab === "errors") renderAdminBank();
  }

  async function abClearErrors(){
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key) return;
    try {
      await fetch(api + "/admin/errors", {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + key }
      });
    } catch (e) {}
    await abLoadErrors();
  }

  function abUsersHTML(){
    const st = abState.usersStatus || "Open this tab to load snapshot…";
    const snap = abState.usersSnap;
    let body = `<p class="ab-status" id="abUsersStatus">${abEsc(st)}</p>`;
    if (snap && snap.ok) {
      body += `<div class="ab-row" style="margin:12px 0">
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.users || 0}</b><br><span class="ab-hint">Accounts</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.activeSubscriptions || 0}</b><br><span class="ab-hint">Active subs</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.expiredOrInactiveSubs || 0}</b><br><span class="ab-hint">Expired / inactive</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.waitlistEntries || 0}</b><br><span class="ab-hint">Waitlist rows</span></div>
      </div>
      <div class="ab-row" style="margin:12px 0">
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.verifiedAccounts || 0}</b><br><span class="ab-hint">Email confirmed</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.signups7d || 0}</b><br><span class="ab-hint">New sign-ups (7 days)</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${snap.deleted7d || 0}</b><br><span class="ab-hint">Accounts deleted (7 days)</span></div>
      </div>`;
      const evs = Array.isArray(snap.recentEvents) ? snap.recentEvents : [];
      body += `<h4 style="margin:16px 0 6px;">Recent activity</h4>`;
      if (evs.length) {
        body += `<div style="overflow-x:auto"><table class="ab-table">
          <thead><tr><th>When</th><th>Event</th><th>Account</th><th>Note</th></tr></thead>
          <tbody>${evs.map(e => `<tr>
            <td style="font-size:.8rem">${abEsc((e.at || "").replace("T"," ").slice(0,19))}</td>
            <td>${e.type === "delete" ? '<span class="ab-pill warn">deleted</span>' : '<span class="ab-pill">new sign-up</span>'}</td>
            <td>${abEsc(e.email || "")}</td>
            <td style="font-size:.8rem">${abEsc(e.note === "had-sub" ? "had an active subscription" : (e.note || ""))}</td>
          </tr>`).join("")}</tbody></table></div>
        <p class="ab-hint">Deleted accounts show a masked email on purpose, so the address is really gone. Activity is kept for 90 days.</p>`;
      } else {
        body += `<p class="ab-hint">No sign-ups or deletions recorded yet.</p>`;
      }
      const sample = Array.isArray(snap.sample) ? snap.sample : [];
      if (sample.length) {
        body += `<div style="overflow-x:auto"><table class="ab-table">
          <thead><tr><th>Email</th><th>Confirmed</th><th>Sub</th><th>Expiry</th><th>Created</th></tr></thead>
          <tbody>
          ${sample.map(u => `<tr>
            <td>${abEsc(u.email || "")}</td>
            <td>${u.verified ? '<span class="ab-pill">yes</span>' : '<span class="ab-pill warn">no</span>'}</td>
            <td>${u.subscriptionActive ? '<span class="ab-pill">active</span>' : '<span class="ab-pill warn">no</span>'}</td>
            <td style="font-size:.8rem">${abEsc(u.subscriptionExpiry || "—")}</td>
            <td style="font-size:.8rem">${abEsc((u.createdAt || "").replace("T"," ").slice(0,19) || "—")}</td>
          </tr>`).join("")}
          </tbody></table></div>
          <p class="ab-hint">Showing up to 50 most recent accounts (by createdAt when present).</p>`;
      }
    }
    return `<div class="ab-box">
      <p class="ab-hint">Snapshot from accounts Worker <code>/admin/snapshot</code>. Requires the same <code>ADMIN_KEY</code> on <b>nursevault-accounts</b>.</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abLoadUsers(true)">Refresh users</button>
      </div>
      ${body}
    </div>`;
  }

  async function abLoadUsers(){
    abState.usersStatus = "Loading…";
    const el = document.getElementById("abUsersStatus");
    if (el) el.textContent = abState.usersStatus;
    const key = abGetKey();
    const api = (typeof AUTH_URL === "string" && AUTH_URL && !AUTH_URL.includes("REPLACE"))
      ? AUTH_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.usersSnap = null;
      abState.usersStatus = !api ? "AUTH_URL missing." : "Unlock admin first.";
      if (abState.tab === "users") renderAdminBank();
      return;
    }
    try {
      const r = await fetch(api + "/admin/snapshot", {
        method: "GET",
        headers: { "Authorization": "Bearer " + key }
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.usersSnap = null;
        abState.usersStatus = (data.error || ("HTTP " + r.status)) +
          (r.status === 401 ? " — set ADMIN_KEY on nursevault-accounts to the same secret." : "");
      } else {
        abState.usersSnap = data;
        abState.usersStatus = "Updated " + (data.at || "").replace("T", " ").slice(0, 19);
      }
    } catch (e) {
      abState.usersSnap = null;
      abState.usersStatus = "Could not load: " + (e && e.message ? e.message : "error");
    }
    if (abState.tab === "users") renderAdminBank();
  }


  // ---------- Reviews moderation (accounts Worker /admin/reviews) ----------
  function abReviewsHTML(){
    const st = abState.reviewsStatus || "Open this tab to load reviews…";
    const filter = abState.reviewsFilter || "pending";
    const c = abState.reviewsCounts || { pending: 0, approved: 0, hidden: 0 };
    const rows = abState.reviews || [];
    const pill = (s) => s === "approved" ? '<span class="ab-pill">published</span>'
      : s === "hidden" ? '<span class="ab-pill warn">hidden</span>'
      : '<span class="ab-pill warn">waiting</span>';
    const stars = (n) => "★".repeat(Math.max(0, Math.min(5, n | 0))) + "☆".repeat(5 - Math.max(0, Math.min(5, n | 0)));
    const tab = (id, label, n) => `<button type="button" class="ab-tab ${filter === id ? "on" : ""}" data-on-click="abReviewsFilter(${abJsArg(id)})">${label} (${n})</button>`;
    let body = `<p class="ab-status" id="abReviewsStatus">${abEsc(st)}</p>
      <div class="ab-acts" style="margin-bottom:10px">
        ${tab("pending", "Waiting", c.pending || 0)}
        ${tab("approved", "Published", c.approved || 0)}
        ${tab("hidden", "Hidden", c.hidden || 0)}
        <button type="button" class="nck-btn-ghost" data-on-click="abLoadReviews()">Refresh</button>
      </div>`;
    if (!rows.length) {
      body += `<p class="ab-hint">${filter === "pending" ? "Nothing waiting for approval." : "No reviews in this list."}</p>`;
    } else {
      body += rows.map(r => {
        const id = abEsc(r.id);
        return `<div class="ab-q" style="margin-bottom:12px">
          <div class="ab-row" style="align-items:center;margin-bottom:8px">
            <div style="flex:1">${pill(r.status)}
              <b style="margin-left:8px;letter-spacing:.06em" aria-label="${r.rating} out of 5">${stars(r.rating)}</b>
              <span class="ab-hint" style="margin-left:8px">${abEsc((r.at || "").replace("T", " ").slice(0, 16))}</span>
            </div>
          </div>
          <p style="margin:0 0 6px;line-height:1.5;white-space:pre-line">${abEsc(r.text)}</p>
          <p class="ab-hint" style="margin:0 0 10px">Shown as <b>${abEsc(r.name)}</b> · account ${abEsc(r.email || "—")}</p>
          <div class="ab-acts">
            ${r.status !== "approved" ? `<button type="button" class="nck-btn" data-on-click="abReviewAction(${abJsArg(id)},'approve')">Publish</button>` : ""}
            ${r.status !== "hidden" ? `<button type="button" class="nck-btn-ghost" data-on-click="abReviewAction(${abJsArg(id)},'hide')">${r.status === "approved" ? "Unpublish" : "Hide"}</button>` : ""}
            <button type="button" class="nck-btn-ghost" data-on-click="abReviewAction(${abJsArg(id)},'delete')">Delete</button>
          </div>
        </div>`;
      }).join("");
      if ((abState.reviewsCounts && (abState.reviewsCounts[filter] || 0) > rows.length)) {
        body += `<p class="ab-hint">Showing the newest ${rows.length}. Handle these and refresh to see older ones.</p>`;
      }
    }
    return `<div class="ab-box">
      <p class="ab-hint">Student reviews from the dashboard. A review only appears on the site after you press <b>Publish</b>. When a student edits a published review it goes back to <b>Waiting</b>.</p>
      ${body}
    </div>`;
  }

  function abReviewsFilter(f){
    abState.reviewsFilter = f;
    abLoadReviews();
  }

  async function abLoadReviews(){
    abState.reviewsStatus = "Loading…";
    const el = document.getElementById("abReviewsStatus");
    if (el) el.textContent = abState.reviewsStatus;
    const key = abGetKey();
    const api = (typeof AUTH_URL === "string" && AUTH_URL && !AUTH_URL.includes("REPLACE")) ? AUTH_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.reviewsStatus = !api ? "AUTH_URL missing." : "Unlock admin first.";
      if (abState.tab === "reviews") renderAdminBank();
      return;
    }
    try {
      const r = await fetch(api + "/admin/reviews?status=" + encodeURIComponent(abState.reviewsFilter || "pending"), {
        method: "GET",
        headers: { "Authorization": "Bearer " + key }
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.reviews = [];
        abState.reviewsStatus = (data.error || ("HTTP " + r.status)) +
          (r.status === 404 ? " — deploy the updated nursevault-accounts Worker first." : "");
      } else {
        abState.reviews = data.reviews || [];
        abState.reviewsCounts = data.counts || { pending: 0, approved: 0, hidden: 0 };
        abState.reviewsStatus = "Updated " + new Date().toLocaleTimeString();
      }
    } catch (e) {
      abState.reviews = [];
      abState.reviewsStatus = "Could not load: " + (e && e.message ? e.message : "error");
    }
    if (abState.tab === "reviews") renderAdminBank();
  }

  async function abReviewAction(id, action){
    if (action === "delete" && !confirm("Delete this review for good?")) return;
    const key = abGetKey();
    const api = AUTH_URL.replace(/\/$/, "");
    abState.reviewsStatus = "Working…";
    const el = document.getElementById("abReviewsStatus");
    if (el) el.textContent = abState.reviewsStatus;
    try {
      const r = await fetch(api + "/admin/reviews/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ id: id, action: action })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.reviewsStatus = data.error || ("HTTP " + r.status);
        if (abState.tab === "reviews") renderAdminBank();
        return;
      }
    } catch (e) {
      abState.reviewsStatus = "Could not save: " + (e && e.message ? e.message : "error");
      if (abState.tab === "reviews") renderAdminBank();
      return;
    }
    await abLoadReviews();
  }

  function abFlagsHTML(){
    const st = abState.flagsStatus || "Open this tab to load reports…";
    const filter = abState.flagsFilter || "all";
    let rows = abState.flags || [];
    if (filter === "open") rows = rows.filter(r => !r.status || r.status === "open");
    else if (filter === "reviewing") rows = rows.filter(r => r.status === "reviewing");
    else if (filter === "fixed") rows = rows.filter(r => r.status === "fixed");
    else if (filter === "wont_fix") rows = rows.filter(r => r.status === "wont_fix");

    const statusPill = (s) => {
      const v = s || "open";
      if (v === "fixed") return '<span class="ab-pill">fixed</span>';
      if (v === "reviewing") return '<span class="ab-pill warn">reviewing</span>';
      if (v === "wont_fix") return '<span class="ab-pill warn">won\'t fix</span>';
      return '<span class="ab-pill warn">open</span>';
    };

    let body = `<p class="ab-status" id="abFlagsStatus">${abEsc(st)}</p>`;
    body += `<div class="ab-acts" style="margin-bottom:10px">
      <button type="button" class="ab-tab ${filter==="all"?"on":""}" data-on-click="abFlagsFilter('all')">All</button>
      <button type="button" class="ab-tab ${filter==="open"?"on":""}" data-on-click="abFlagsFilter('open')">Open</button>
      <button type="button" class="ab-tab ${filter==="reviewing"?"on":""}" data-on-click="abFlagsFilter('reviewing')">Reviewing</button>
      <button type="button" class="ab-tab ${filter==="fixed"?"on":""}" data-on-click="abFlagsFilter('fixed')">Fixed</button>
    </div>`;

    if (rows.length) {
      body += rows.map((r, i) => {
        const id = abEsc(r.id);
        const full = abEsc(r.questionText || "");
        const note = abEsc(r.adminNote || "");
        return `<div class="ab-q" id="abFlagCard-${id}" style="margin-bottom:12px">
          <div class="ab-row" style="align-items:center;margin-bottom:8px">
            <div style="flex:1">
              ${statusPill(r.status)}
              <span class="ab-hint" style="margin-left:8px">${abEsc((r.at || "").replace("T"," ").slice(0,19))}</span>
              · <b>${abEsc(r.subject || r.cadre || "—")}</b>
            </div>
          </div>
          <p style="margin:0 0 10px;line-height:1.45">${full}</p>
          ${r.questionId ? `<p class="ab-hint" style="margin:0 0 8px">ID: <code>${abEsc(r.questionId)}</code>${r.setId ? " · set: " + abEsc(r.setId) : ""}</p>` : ""}
          <label>Admin note</label>
          <textarea id="abFlagNote-${id}" rows="2" placeholder="What is wrong / how you'll fix it…">${note}</textarea>
          <div class="ab-acts">
            <button type="button" class="nck-btn" data-on-click="abFlagAction(${abJsArg(id)},'reviewing')">Mark reviewing</button>
            <button type="button" class="nck-btn" data-on-click="abFlagAction(${abJsArg(id)},'fixed')">Mark fixed</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abFlagAction(${abJsArg(id)},'open')">Reopen</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abFlagAction(${abJsArg(id)},'wont_fix')">Won't fix</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abCopyFlag(${abJsArg(id)})">Copy text</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abSendFlagToBuilder(${abJsArg(id)})">Send to builder</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abDismissFlag(${abJsArg(id)})">Dismiss</button>
          </div>
        </div>`;
      }).join("");
    } else if (abState.flagsLoaded) {
      body += `<p class="ab-hint">No flags in this filter. Students use <b>Flag question</b> in NCK Prep.</p>`;
    }
    return `<div class="ab-box">
      <p class="ab-hint">Student flags from NCK Prep. You can review, note, mark status, copy, or pull the text into the question builder. <b>Dismiss</b> deletes the report.</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abLoadFlags(true)">Refresh flags</button>
      </div>
      ${body}
    </div>`;
  }

  function abFlagsFilter(f){
    abState.flagsFilter = f || "all";
    if (abState.tab === "flags") renderAdminBank();
  }

  async function abFlagAction(id, status){
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key || !id) return;
    const noteEl = document.getElementById("abFlagNote-" + id);
    const adminNote = noteEl ? noteEl.value : "";
    const st = document.getElementById("abFlagsStatus");
    if (st) st.textContent = "Updating…";
    try {
      const r = await fetch(api + "/admin/reports/update", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ id, status, adminNote })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (st) st.textContent = data.error || ("Update failed (" + r.status + ")");
        return;
      }
      // patch local list
      abState.flags = (abState.flags || []).map(x => x.id === id ? Object.assign({}, x, data.report || { status, adminNote }) : x);
      if (st) st.textContent = "Updated " + id + " → " + status;
      if (abState.tab === "flags") renderAdminBank();
    } catch (e) {
      if (st) st.textContent = "Update failed: " + (e && e.message ? e.message : "error");
    }
  }

  function abCopyFlag(id){
    const rec = (abState.flags || []).find(r => r.id === id);
    const text = rec ? (rec.questionText || "") : "";
    const st = document.getElementById("abFlagsStatus");
    if (!text) { if (st) st.textContent = "Nothing to copy."; return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){
        if (st) st.textContent = "Copied question text.";
      }).catch(function(){
        if (st) st.textContent = "Could not copy.";
      });
    } else {
      if (st) st.textContent = text.slice(0, 120) + "…";
    }
  }

  function abSendFlagToBuilder(id){
    const rec = (abState.flags || []).find(r => r.id === id);
    if (!rec) return;
    abState.form = abState.form || {};
    abState.form.source = (rec.questionText || "") +
      (rec.adminNote ? ("\n\n[Admin note] " + rec.adminNote) : "") +
      "\n\n[Flagged item — rewrite or fix based on this stem.]";
    if (rec.subject) abState.form.topic = rec.subject;
    abState.tab = "builder";
    abState.status = "Loaded flagged question into source text. Edit or generate a replacement, then publish.";
    renderAdminBank();
  }

  async function abLoadFlags(){
    abState.flagsStatus = "Loading flags…";
    const el = document.getElementById("abFlagsStatus");
    if (el) el.textContent = abState.flagsStatus;
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL && !NCK_BANK_API_URL.includes("REPLACE"))
      ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.flags = [];
      abState.flagsLoaded = true;
      abState.flagsStatus = !api ? "NCK_BANK_API_URL missing." : "Unlock admin first.";
      if (abState.tab === "flags") renderAdminBank();
      return;
    }
    try {
      const r = await fetch(api + "/admin/reports", {
        method: "GET",
        headers: { "Authorization": "Bearer " + key }
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.flags = [];
        abState.flagsStatus = (data.error || ("HTTP " + r.status)) +
          (r.status === 401 ? " — ADMIN_KEY on nursevault-nck must match the key you used to unlock." : "");
      } else {
        abState.flags = Array.isArray(data.reports) ? data.reports : [];
        abState.flagsStatus = "Loaded " + abState.flags.length + " report(s).";
      }
      abState.flagsLoaded = true;
    } catch (e) {
      abState.flags = [];
      abState.flagsLoaded = true;
      abState.flagsStatus = "Could not load flags: " + (e && e.message ? e.message : "error");
    }
    if (abState.tab === "flags") renderAdminBank();
  }

  async function abDismissFlag(id){
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key || !id) return;
    try {
      await fetch(api + "/admin/reports", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ id })
      });
    } catch (e) {}
    await abLoadFlags(true);
  }

  function abBanksHTML(){
    const st = abState.banksStatus || "";
    const files = abState.bankFiles || [];
    const edit = abState.bankEdit;
    let body = `<p class="ab-status" id="abBanksStatus">${abEsc(st)}</p>`;

    if (edit && edit.key) {
      const qs = edit.questions || [];
      body += `<div class="ab-box" style="margin-top:12px">
        <p class="ab-hint"><b>Editing</b> <code>${abEsc(edit.key)}</code> · ${qs.length} question(s)</p>
        <div class="ab-row">
          <div><label>Subject</label><input type="text" id="abEditSubject" value="${abEsc(edit.subject || "")}" /></div>
          <div><label>Title</label><input type="text" id="abEditTitle" value="${abEsc(edit.title || "")}" /></div>
          <div><label>Cadre</label><input type="text" id="abEditCadre" value="${abEsc(edit.cadre || "KRCHN")}" /></div>
        </div>
        <div class="ab-acts">
          <button type="button" class="nck-btn" data-on-click="abSaveBankFile()">Save to R2</button>
          <button type="button" class="nck-btn-ghost" data-on-click="abCloseBankEdit()">Close editor</button>
        </div>
        <p class="ab-status" id="abEditStatus"></p>
        ${abBankMoveBarHTML(qs)}
        ${qs.map((q, i) => !abBankQShown(q) ? "" : `
          <div class="ab-q" id="abEditQ${i}">
            <p class="ab-hint"><label style="display:inline-flex;align-items:center;gap:6px;font-weight:600"><input type="checkbox" ${(abState.bankSel || {})[i] ? "checked" : ""} data-on-change="abBankTick(${i},this.checked)" /> Select</label> · #${i + 1} · <button type="button" class="nck-btn-ghost" data-on-click="abDeleteBankQuestion(${i})">Delete question</button></p>
            <label>Question</label>
            <textarea data-on-change="abPatchBankQ(${i},'q',this.value)">${abEsc(q.q || "")}</textarea>
            <label>Options (one per line)</label>
            <textarea data-on-change="abPatchBankOpts(${i},this.value)">${abEsc((q.options || []).join("\n"))}</textarea>
            <div class="ab-row">
              <div><label>Answer index</label><input type="text" value="${abEsc(q.answer)}" data-on-change="abPatchBankQ(${i},'answer',this.value)" /></div>
              <div><label>Topic</label><input type="text" value="${abEsc(q.topic || "")}" data-on-change="abPatchBankQ(${i},'topic',this.value)" /></div>
              <div><label>Group</label><input type="text" value="${abEsc(q.group || "")}" data-on-change="abPatchBankQ(${i},'group',this.value)" /></div>
            </div>
            <div class="ab-row">
              <div><label>Bloom level</label><select data-on-change="abPatchBankQ(${i},'bloom',this.value)">${abClsOpts(AB_BLOOM, q.bloom)}</select></div>
              <div><label>Difficulty</label><select data-on-change="abPatchBankQ(${i},'difficulty',this.value)">${abClsOpts(AB_DIFF, q.difficulty)}</select></div>
            </div>
            <label>Explanation</label>
            <textarea data-on-change="abPatchBankQ(${i},'explanation',this.value)">${abEsc(q.explanation || "")}</textarea>
          </div>`).join("")}
      </div>`;
    } else {
      const catalogRows = abState.banks;
      if (Array.isArray(catalogRows) && catalogRows.length) {
        body += `<p class="ab-hint">Catalog sets (student-facing):</p>
          <div style="overflow-x:auto"><table class="ab-table">
          <thead><tr><th>Subject / set</th><th>Cadre</th><th>Q</th><th>Access</th></tr></thead>
          <tbody>
          ${catalogRows.map(r => `<tr>
            <td><b>${abEsc(r.title || r.subject || r.id || "—")}</b></td>
            <td>${abEsc(r.cadre || "—")}</td>
            <td>${r.questionCount != null ? r.questionCount : "—"}</td>
            <td>${r.locked ? '<span class="ab-pill warn">locked</span>' : '<span class="ab-pill">ok</span>'}</td>
          </tr>`).join("")}
          </tbody></table></div>`;
      }
      const totals = abState.bankTotals;
      const byTime = files.slice().sort((a, b) => abTime(b.uploaded) - abTime(a.uploaded));
      const latest = byTime[0] || {};
      const subjLast = {};
      files.forEach((f) => { const k = f.subject || "(unspecified)"; if (abTime(f.uploaded) > (subjLast[k] || 0)) subjLast[k] = abTime(f.uploaded); });
      if (totals) {
        body += `<div class="ab-row" style="margin:12px 0">
          <div class="ab-box" style="flex:1;margin:0"><b>${totals.totalFiles || 0}</b><br><span class="ab-hint">R2 bank files</span></div>
          <div class="ab-box" style="flex:1;margin:0"><b>${totals.totalQuestions || 0}</b><br><span class="ab-hint">Total questions in R2</span></div>
          <div class="ab-box" style="flex:1;margin:0"><b>${(totals.subjects || []).length}</b><br><span class="ab-hint">Subjects / topics</span></div>
          <div class="ab-box" style="flex:2;margin:0"><b style="font-size:1.05rem;line-height:1.3;display:block">${files.length ? abEsc(abFmtTime(latest.uploaded)) : "—"}</b><br><span class="ab-hint">Last published to R2${latest && latest.key ? " · " + abEsc(latest.key.replace(/^nck-banks\//, "")) : ""}</span></div>
        </div>`;
        if ((totals.subjects || []).length) {
          body += `<p class="ab-hint">Questions per subject (from file metadata):</p>
            <div style="overflow-x:auto"><table class="ab-table">
            <thead><tr><th>Subject / topic</th><th>Files</th><th>Questions</th><th>Last published</th></tr></thead>
            <tbody>
            ${totals.subjects.map(s => `<tr>
              <td><b>${abEsc(s.subject || "—")}</b></td>
              <td>${s.files != null ? s.files : "—"}</td>
              <td><b>${s.questions != null ? s.questions : "—"}</b></td>
              <td>${subjLast[s.subject || "(unspecified)"] ? abEsc(abFmtTime(new Date(subjLast[s.subject || "(unspecified)"]).toISOString())) : "—"}</td>
            </tr>`).join("")}
            </tbody></table></div>`;
        }
      }
      body += abAuditHTML();
      body += `<p class="ab-hint" style="margin-top:14px">R2 bank files, newest first (edit in place). "Last published" is when the file was last written to R2, including edits saved here:</p>`;
      if (files.length) {
        body += `<div style="overflow-x:auto"><table class="ab-table">
          <thead><tr><th>File</th><th>Subject</th><th>Questions</th><th>Size</th><th>Last published</th><th></th></tr></thead>
          <tbody>
          ${byTime.map(f => `<tr>
            <td><code style="font-size:.78rem">${abEsc(f.key)}</code></td>
            <td>${abEsc(f.subject || "—")}</td>
            <td>${f.questionCount != null ? f.questionCount : "—"}</td>
            <td>${f.size != null ? Math.round(f.size / 100) / 10 + " KB" : "—"}</td>
            <td style="white-space:nowrap;font-size:.8rem">${abEsc(abFmtTime(f.uploaded))}</td>
            <td><button type="button" class="nck-btn" data-on-click="abOpenBankFile(${abJsArg(f.key)})">Edit questions</button></td>
          </tr>`).join("")}
          </tbody></table></div>`;
      } else {
        body += `<p class="ab-hint">No bank files listed yet. Click <b>Refresh files</b>.</p>`;
      }
    }

    return `<div class="ab-box">
      <p class="ab-hint">Manage NCK banks in R2. Open a file to edit or delete individual questions, then <b>Save to R2</b>.</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abLoadBanksCatalog(true)">Refresh catalog</button>
        <button type="button" class="nck-btn" data-on-click="abLoadBankFiles()">Refresh files</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abReloadBanksWorker()">Force Worker reload</button>
      </div>
      ${body}
    </div>`;
  }

  /* ====================== R2 PUBLISHER (upload a file, or add one question) ====================== */
  function abApi(){ return (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : ""; }

  /** "21 Nov 2026, 4:05 PM (2 h ago)" for a timestamp from R2. Shows the raw text if it cannot be read. */
  function abFmtTime(v){
    if (!v) return "—";
    const d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    const ago = mins < 1 ? "just now" : mins < 60 ? mins + " min ago" : mins < 2880 ? Math.round(mins / 60) + " h ago" : Math.round(mins / 1440) + " days ago";
    return d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) + " (" + ago + ")";
  }
  function abTime(v){ const d = new Date(v); return isNaN(d.getTime()) ? 0 : d.getTime(); }

  function abR2Slug(s){ return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "bank"; }
  function abR2Name(subject, part){
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
    return "nck-banks/nck-" + abR2Slug(subject) + "-" + stamp + "-" + Math.random().toString(36).slice(2, 6) + (part ? "-p" + part : "") + ".json";
  }

  /** Turns one question from an uploaded file into the shape the site uses. Returns { q } or { why }. */
  function abR2NormQ(raw, topicDefault, base){
    if (!raw || typeof raw !== "object") return { why: "not a question object" };
    const stem = String(raw.q || raw.question || raw.stem || raw.text || "").trim();
    let opts = raw.options || raw.choices || raw.answers;
    if (!stem) return { why: "no question text" };
    if (!Array.isArray(opts)) return { why: "no options list" };
    opts = opts.map((o) => o == null ? "" : typeof o === "object" ? String(o.text || o.label || o.option || o.value || "") : String(o)).map((s) => s.trim());
    if (opts.every((o) => /^[A-Ha-h][\.\)]\s+/.test(o))) opts = opts.map((o) => o.replace(/^[A-Ha-h][\.\)]\s+/, ""));
    if (opts.length < 2 || opts.length > 8 || opts.some((o) => !o)) return { why: "needs 2 to 8 non-empty options" };
    const norm = (t) => t.toLowerCase().replace(/\s+/g, " ").trim();
    if (new Set(opts.map(norm)).size !== opts.length) return { why: "two options are identical" };
    const a = raw.answer != null ? raw.answer : raw.correct != null ? raw.correct : raw.correctIndex;
    let ans = -1;
    if (typeof a === "number" && Number.isInteger(a)) ans = a - base;
    else if (a != null) {
      const t = String(a).trim();
      if (/^[A-Ha-h]$/.test(t)) ans = t.toUpperCase().charCodeAt(0) - 65;
      else if (/^\d+$/.test(t)) ans = parseInt(t, 10) - base;
      else ans = opts.findIndex((o) => norm(o) === norm(t));
    }
    if (!Number.isInteger(ans) || ans < 0 || ans >= opts.length) return { why: "correct answer missing or out of range" };
    const level = ["recall", "application", "analysis"].indexOf(String(raw.level || "")) >= 0 ? String(raw.level) : "";
    const bloomRaw = String(raw.bloom || "").toLowerCase().trim().replace(/^analyse$/, "analyze");
    const bloom = ["remember", "understand", "apply", "analyze", "evaluate"].indexOf(bloomRaw) >= 0 ? bloomRaw : "";
    const diffRaw = String(raw.difficulty || "").toLowerCase().trim();
    const difficulty = ["easy", "medium", "hard"].indexOf(diffRaw) >= 0 ? diffRaw : "";
    return { q: {
      id: String(raw.id || ""), q: stem, options: opts, answer: ans,
      explanation: String(raw.explanation || raw.explain || raw.rationale || "").trim(),
      topic: String(raw.topic || raw.subject || topicDefault || "General").trim() || "General",
      group: String(raw.group || "General"), level: level, bloom: bloom, difficulty: difficulty,
      source_quote: String(raw.source_quote || "").slice(0, 500),
      flags: Array.isArray(raw.flags) ? raw.flags.map((f) => String(f).slice(0, 80)).slice(0, 8) : [],
      access: raw.access === "free" ? "free" : "paid"
    } };
  }

  /** Finds the questions in a file: {questions:[]}, a plain array, or {sets:[{questions:[]}]}. */
  function abR2Collect(data){
    const out = [], meta = { subject: "", title: "", cadre: "" };
    const take = (arr, topic) => (arr || []).forEach((q) => out.push({ raw: q, topic: topic }));
    if (Array.isArray(data)) take(data, "");
    else if (data && typeof data === "object") {
      meta.subject = String(data.subject || data.topic || ""); meta.title = String(data.title || ""); meta.cadre = String(data.cadre || "");
      if (Array.isArray(data.questions)) take(data.questions, meta.subject);
      if (Array.isArray(data.sets)) data.sets.forEach((s) => { if (s) { take(s.questions, String(s.subject || s.title || meta.subject)); if (!meta.cadre && s.cadre && s.cadre !== "All") meta.cadre = String(s.cadre); if (!meta.subject) meta.subject = String(s.subject || s.title || ""); } });
    }
    return { list: out, meta: meta };
  }

  function abR2Build(){
    const r = abState.r2; if (!r || !r.collected) return;
    const base = r.base;
    r.items = []; r.rejects = []; r.warnings = 0;
    r.collected.list.forEach((c, i) => {
      const x = abR2NormQ(c.raw, c.topic, base);
      if (x.q) { if (!x.q.explanation) r.warnings++; r.items.push(x.q); } else r.rejects.push({ n: i + 1, why: x.why });
    });
  }

  async function abR2PickFile(input){
    const f = input && input.files && input.files[0]; if (!f) return;
    const box = document.getElementById("r2Preview");
    if (box) box.innerHTML = '<p class="ab-hint">Reading ' + abEsc(f.name) + '…</p>';
    let data;
    try { data = JSON.parse(await f.text()); }
    catch (e) { abState.r2 = null; if (box) box.innerHTML = '<p class="ab-status" style="color:#b42318">That file is not valid JSON, so nothing was loaded. (' + abEsc(e.message || "parse error") + ')</p>'; return; }
    const collected = abR2Collect(data);
    if (!collected.list.length) { abState.r2 = null; if (box) box.innerHTML = '<p class="ab-status" style="color:#b42318">No questions were found in that file. Expected a list of questions, or an object with "questions" or "sets".</p>'; return; }
    // Numbers in the file: 0 = first option, or 1 = first option. Guess from the data; you can change it.
    let base = 0;
    const nums = collected.list.map((c) => c.raw && c.raw.answer).filter((v) => typeof v === "number");
    if (nums.length && nums.indexOf(0) < 0 && Math.min.apply(null, nums) >= 1) base = 1;
    abState.r2 = { fileName: f.name, collected: collected, base: base, guessed: base === 1, items: [], rejects: [], warnings: 0 };
    abR2Build(); abR2RenderPreview();
  }
  function abR2SetBase(v){ if (!abState.r2) return; abState.r2.guessed = false; abState.r2.base = Number(v) === 1 ? 1 : 0; abR2Build(); abR2RenderPreview(); }

  function abR2RenderPreview(){
    const box = document.getElementById("r2Preview"); if (!box) return;
    const r = abState.r2; if (!r) { box.innerHTML = ""; return; }
    const m = r.collected.meta;
    const cadre = (document.getElementById("r2Cadre") || {}).value || (m.cadre === "KRCHN" || m.cadre === "BScN" ? m.cadre : "");
    const subject = (document.getElementById("r2Subject") || {}).value || m.subject || (r.items[0] && r.items[0].topic) || "";
    const access = (document.getElementById("r2Access") || {}).value || "paid";
    const sample = r.items.slice(0, 2).map((q) => '<div class="ab-q"><b>' + abEsc(q.q) + '</b><br>' + q.options.map((o, k) => (k === q.answer ? "✓ " : "") + "ABCDEFGH"[k] + ". " + abEsc(o)).join("<br>") + '<br><span class="ab-hint">' + abEsc(q.explanation ? "Explanation: " + q.explanation.slice(0, 140) : "No explanation") + '</span></div>').join("");
    box.innerHTML = '<div class="ab-box" style="margin-top:12px">' +
      '<p class="ab-hint"><b>' + abEsc(r.fileName) + '</b>: <b>' + r.items.length + '</b> usable question(s)' +
      (r.rejects.length ? ', <span style="color:#b42318"><b>' + r.rejects.length + '</b> will be skipped</span>' : '') +
      (r.warnings ? ', <span style="color:#7a5316">' + r.warnings + ' without an explanation</span>' : '') + '.</p>' +
      '<div class="ab-row">' +
        '<div><label>Cadre (required)</label><select id="r2Cadre" data-on-change="abR2RenderPreview()"><option value="">Choose…</option><option' + (cadre === "KRCHN" ? " selected" : "") + '>KRCHN</option><option' + (cadre === "BScN" ? " selected" : "") + '>BScN</option></select></div>' +
        '<div><label>Subject / topic</label><input type="text" id="r2Subject" value="' + abEsc(subject) + '" /></div>' +
        '<div><label>Access</label><select id="r2Access"><option value="paid"' + (access === "paid" ? " selected" : "") + '>Paid</option><option value="free"' + (access === "free" ? " selected" : "") + '>Free</option></select></div>' +
        '<div><label>Answers in the file count from</label><select data-on-change="abR2SetBase(this.value)"><option value="0"' + (r.base === 0 ? " selected" : "") + '>0 (A = 0)</option><option value="1"' + (r.base === 1 ? " selected" : "") + '>1 (A = 1)</option></select></div>' +
      '</div>' +
      (r.base === 1 && r.guessed ? '<p class="ab-status" style="color:#7a5316">The file has no answer numbered 0, so the numbers were read as starting from 1. Check the samples.</p>' : '') +
      '<p class="ab-hint">Check the two samples below: the ✓ must be on the right answer. If it is on the wrong option, change the "count from" box.</p>' + sample +
      (r.rejects.length ? '<p class="ab-hint" style="margin-top:8px">Skipped: ' + r.rejects.slice(0, 10).map((x) => "#" + x.n + " (" + abEsc(x.why) + ")").join("; ") + (r.rejects.length > 10 ? "; and " + (r.rejects.length - 10) + " more" : "") + '</p>' : '') +
      '<div class="ab-acts"><button type="button" class="nck-btn" id="r2PubBtn" data-on-click="abR2PublishFile()" ' + (r.items.length ? "" : "disabled") + '>Publish ' + r.items.length + ' to R2</button></div>' +
      '<p class="ab-status" id="r2FileStatus"></p></div>';
  }

  async function abR2Post(api, key, filekey, subject, title, cadre, questions){
    const res = await fetch(api + "/admin/file", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ key: filekey, subject: subject, title: title, cadre: cadre, questions: questions }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) throw new Error((d && d.error) || ("HTTP " + res.status) + (res.status === 401 ? " (admin key does not match the NCK Worker)" : ""));
    return d;
  }
  async function abR2AfterPublish(){
    try { await abLoadBankFiles(); if (typeof abLoadBanksCatalog === "function") await abLoadBanksCatalog(true); if (typeof abReloadBanksWorker === "function") await abReloadBanksWorker(); } catch (e) {}
  }

  async function abR2PublishFile(){
    const r = abState.r2; const st = document.getElementById("r2FileStatus");
    const say = (t, bad) => { if (st) { st.textContent = t; st.style.color = bad ? "#b42318" : ""; } };
    if (!r || !r.items.length) return say("Choose a file first.", true);
    const cadre = (document.getElementById("r2Cadre") || {}).value;
    const subject = ((document.getElementById("r2Subject") || {}).value || "").trim();
    const access = (document.getElementById("r2Access") || {}).value === "free" ? "free" : "paid";
    if (cadre !== "KRCHN" && cadre !== "BScN") return say("Choose the cadre (KRCHN or BScN) first.", true);
    if (!subject) return say("Give the subject / topic a name.", true);
    const key = abGetKey(), api = abApi();
    if (!key) return say("Admin key missing. Unlock again.", true);
    if (!api) return say("NCK_BANK_API_URL is not set.", true);
    if (!confirm("Publish " + r.items.length + " question(s) to R2 as " + cadre + " · " + subject + " (" + access + ")?" + (r.rejects.length ? "\n" + r.rejects.length + " unusable question(s) will be skipped." : ""))) return;
    const list = r.items.map((q, i) => Object.assign({}, q, { id: q.id || "q-" + (i + 1), cadre: cadre, access: access, topic: q.topic || subject }));
    const btn = document.getElementById("r2PubBtn"); if (btn) btn.disabled = true;
    let saved = 0, parts = 0; const keys = [];
    try {
      for (let i = 0; i < list.length; i += 800) {
        const chunk = list.slice(i, i + 800); parts++;
        say("Publishing " + (i + chunk.length) + " of " + list.length + "…");
        const fk = abR2Name(subject, list.length > 800 ? parts : 0);
        const d = await abR2Post(api, key, fk, subject, subject + " (uploaded)", cadre, chunk);
        saved += d.questionCount || chunk.length; keys.push(d.key || fk);
      }
      say("Published " + saved + " question(s) to R2 at " + new Date().toLocaleString() + " → " + keys.join(", ") + ". Refreshing…");
      await abR2AfterPublish();
      say("Published " + saved + " question(s) to R2 at " + new Date().toLocaleString() + " → " + keys.join(", ") + ".");
    } catch (e) {
      say("Could not publish: " + (e && e.message ? e.message : "error") + (saved ? " (" + saved + " were saved before the error)" : ""), true);
    }
    if (btn) btn.disabled = false;
  }

  function abR2FillDest(){
    const sel = document.getElementById("r2Dest"); if (!sel) return;
    const keep = sel.value;
    const files = (abState.bankFiles || []).slice().sort((a, b) => abTime(b.uploaded) - abTime(a.uploaded));
    sel.innerHTML = '<option value="__new__">A new file</option>' + files.map((f) => '<option value="' + abEsc(f.key) + '">Add to: ' + abEsc(f.key.replace(/^nck-banks\//, "")) + (f.subject ? " · " + abEsc(f.subject) : "") + (f.questionCount != null ? " (" + f.questionCount + " q)" : "") + '</option>').join("");
    if (keep && Array.prototype.some.call(sel.options, (o) => o.value === keep)) sel.value = keep;
  }

  async function abR2PublishOne(){
    const v = (id) => ((document.getElementById(id) || {}).value || "").trim();
    const st = document.getElementById("r2OneStatus");
    const say = (t, bad) => { if (st) { st.textContent = t; st.style.color = bad ? "#b42318" : ""; } };
    const stem = v("r2qQ");
    const opts = ["r2qA", "r2qB", "r2qC", "r2qD"].map(v);
    const picked = document.querySelector('input[name="r2qCorrect"]:checked');
    const ans = picked ? Number(picked.value) : -1;
    const dest = v("r2Dest") || "__new__";
    let cadre = v("r2qCadre");
    const topic = v("r2qTopic");
    const expl = v("r2qExpl");
    if (!stem) return say("Type the question.", true);
    if (opts.some((o) => !o)) return say("Fill in all four options.", true);
    if (new Set(opts.map((o) => o.toLowerCase().replace(/\s+/g, " "))).size !== 4) return say("Two options are the same.", true);
    if (ans < 0) return say("Tick which option is correct.", true);
    if (dest === "__new__" && cadre !== "KRCHN" && cadre !== "BScN") return say("Choose the cadre (KRCHN or BScN).", true);
    if (!topic) return say("Give the topic.", true);
    if (!expl && !confirm("This question has no explanation. Publish it anyway?")) return;
    const key = abGetKey(), api = abApi();
    if (!key) return say("Admin key missing. Unlock again.", true);
    if (!api) return say("NCK_BANK_API_URL is not set.", true);
    const bloom = v("r2qBloom"), difficulty = v("r2qDifficulty");
    const level = v("r2qLevel") || (bloom ? AB_BLOOM_TO_LEVEL[bloom] : "");
    const q = { id: "", q: stem, options: opts, answer: ans, explanation: expl, topic: topic, group: "General",
      level: level, bloom: bloom, difficulty: difficulty, source_quote: "", flags: ["admin-single"], access: v("r2qAccess") === "free" ? "free" : "paid" };
    const btn = document.getElementById("r2OneBtn"); if (btn) btn.disabled = true;
    try {
      let d;
      if (dest === "__new__") {
        q.cadre = cadre; q.id = "q-1";
        say("Publishing…");
        d = await abR2Post(api, key, abR2Name(topic, 0), topic, topic + " (single)", cadre, [q]);
      } else {
        say("Reading the existing file…");
        const g = await fetch(api + "/admin/file?key=" + encodeURIComponent(dest), { headers: { "Authorization": "Bearer " + key } });
        const gd = await g.json().catch(() => ({}));
        if (!g.ok || !Array.isArray(gd.questions)) throw new Error((gd && gd.error) || ("could not open that file (HTTP " + g.status + ")"));
        const fcad = gd.cadre === "BScN" ? "BScN" : "KRCHN";
        if (gd.questions.some((x) => String(x.q || "").trim().toLowerCase() === stem.toLowerCase()) && !confirm("A question with exactly this text is already in that file. Add it again?")) { if (btn) btn.disabled = false; return say("Cancelled."); }
        q.cadre = fcad; q.id = "q-" + (gd.questions.length + 1);
        d = await abR2Post(api, key, dest, gd.subject || topic, gd.title || "", fcad, gd.questions.concat([q]));
      }
      say("Published at " + new Date().toLocaleString() + " → " + (d.key || dest) + " (" + d.questionCount + " question" + (d.questionCount === 1 ? "" : "s") + " in that file).");
      ["r2qQ", "r2qA", "r2qB", "r2qC", "r2qD", "r2qExpl"].forEach((id) => { const el = document.getElementById(id); if (el) el.value = ""; });
      document.querySelectorAll('input[name="r2qCorrect"]').forEach((el) => { el.checked = false; });
      await abR2AfterPublish();
    } catch (e) { say("Could not publish: " + (e && e.message ? e.message : "error"), true); }
    if (btn) btn.disabled = false;
  }

  function abR2HTML(){
    const topics = abTopicList();
    return `
      <div class="ab-box">
        <h3 style="margin:0 0 6px">Publish to R2</h3>
        <p class="ab-hint">Put questions straight into the question bank. Nothing is overwritten: an uploaded file always becomes a new file. Students see new questions within about a minute.</p>
      </div>
      <div class="ab-box">
        <h3 style="margin:0 0 6px">1. Upload a file of questions</h3>
        <p class="ab-hint">A .json file with a list of questions (each with question text, options and the correct answer). A file from the Question builder's Download button works.</p>
        <input type="file" accept=".json,application/json" data-on-change="abR2PickFile(this)" />
        <div id="r2Preview"></div>
      </div>
      <div class="ab-box">
        <h3 style="margin:0 0 6px">2. Add a single question</h3>
        <label>Question</label><textarea id="r2qQ" rows="3"></textarea>
        <div class="ab-row">${["A", "B", "C", "D"].map((L, k) => `<div style="flex:1;min-width:220px"><label><input type="radio" name="r2qCorrect" value="${k}" /> ${L} (tick if correct)</label><input type="text" id="r2q${L}" /></div>`).join("")}</div>
        <label>Explanation</label><textarea id="r2qExpl" rows="3"></textarea>
        <div class="ab-row">
          <div><label>Topic</label><input type="text" id="r2qTopic" list="r2Topics" /><datalist id="r2Topics">${topics.map((t) => `<option value="${abEsc(t)}">`).join("")}</datalist></div>
          <div><label>Cadre</label><select id="r2qCadre"><option value="">Choose…</option><option>KRCHN</option><option>BScN</option></select></div>
          <div><label>Level (optional)</label><select id="r2qLevel"><option value="">—</option><option>recall</option><option>application</option><option>analysis</option></select></div>
          <div><label>Bloom level (optional)</label><select id="r2qBloom"><option value="">—</option>${["remember", "understand", "apply", "analyze", "evaluate"].map((b) => `<option value="${b}">${abBloomLabel(b)}</option>`).join("")}</select></div>
          <div><label>Difficulty (optional)</label><select id="r2qDifficulty"><option value="">—</option><option>easy</option><option>medium</option><option>hard</option></select></div>
          <div><label>Access</label><select id="r2qAccess"><option value="paid">Paid</option><option value="free">Free</option></select></div>
        </div>
        <label>Put it in</label>
        <select id="r2Dest"><option value="__new__">A new file</option></select>
        <p class="ab-hint">Adding to an existing file keeps that file's cadre (the cadre box above is then ignored).</p>
        <div class="ab-acts"><button type="button" class="nck-btn" id="r2OneBtn" data-on-click="abR2PublishOne()">Publish question</button>
          <button type="button" class="nck-btn-ghost" data-on-click="abLoadBankFiles()">Refresh file list</button></div>
        <p class="ab-status" id="r2OneStatus"></p>
      </div>`;
  }

  /* ---------- Move questions to the right topic (bulk) ----------
     Students see each question under its own "topic" field, so fixing a question that
     landed in the wrong topic = changing that field. Filter, tick, pick the right topic, Move, then Save to R2. */
  function abBankSync(){
    const e = abState.bankEdit; if (!e) return;
    const v = (id) => { const el = document.getElementById(id); return el ? el.value : null; };
    const s = v("abEditSubject"), t = v("abEditTitle"), c = v("abEditCadre");
    if (s !== null) e.subject = s;
    if (t !== null) e.title = t;
    if (c !== null) e.cadre = c;
  }
  /* ---------- Bloom's taxonomy + difficulty tagging ---------- */
  const AB_BLOOM = ["remember", "understand", "apply", "analyze", "evaluate"];
  const AB_DIFF = ["easy", "medium", "hard"];
  const AB_BLOOM_LABEL = { remember: "Recall", understand: "Understanding", apply: "Application", analyze: "Analysis", evaluate: "Evaluation" };
  function abBloomLabel(v){ return AB_BLOOM_LABEL[v] || v; }
  const AB_BLOOM_TO_LEVEL = { remember: "recall", understand: "recall", apply: "application", analyze: "analysis", evaluate: "analysis" };
  function abClsOpts(list, cur){
    return '<option value="">— not set —</option>' + list.map(v => `<option value="${v}" ${cur === v ? "selected" : ""}>${abBloomLabel(v)}</option>`).join("");
  }
  async function abClsCall(body){
    const key = abGetKey();
    const url = String(NCK_EXPLAIN_URL || "").replace(/\/$/, "");
    let lastErr = "";
    for (let attempt = 1; attempt <= 3; attempt++) {
      if (attempt > 1) await new Promise(r => setTimeout(r, 1500 * attempt));
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 120000);
      try {
        const res = await fetch(url, { method: "POST", signal: ctl.signal,
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
          body: JSON.stringify(body) });
        const data = await res.json().catch(() => ({}));
        clearTimeout(timer);
        if (res.status === 401) { const e = new Error("Admin key was not accepted. Lock and unlock again."); e.fatal = true; throw e; }
        if (res.ok && data && data.ok !== false) return data;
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
  function abBankTickedIdx(){
    return Object.keys(abState.bankSel || {}).filter(k => abState.bankSel[k]).map(Number);
  }
  function abBankStatusAfterRender(t){
    abState.banksStatus = t;
    if (abState.tab === "banks") renderAdminBank();
    const st = document.getElementById("abEditStatus"); if (st) st.textContent = t;
  }
  function abBankApplyTags(){
    abBankSync();
    const e = abState.bankEdit; if (!e) return;
    const b = (document.getElementById("abBulkBloom") || {}).value || "";
    const d = (document.getElementById("abBulkDiff") || {}).value || "";
    const idx = abBankTickedIdx();
    const st = document.getElementById("abEditStatus");
    if (!b && !d) { if (st) st.textContent = "Choose a Bloom level and/or a difficulty to apply."; return; }
    if (!idx.length) { if (st) st.textContent = "Tick at least one question first."; return; }
    idx.forEach(i => {
      const q = e.questions[i]; if (!q) return;
      if (b) { q.bloom = b; if (!q.level) q.level = AB_BLOOM_TO_LEVEL[b]; }
      if (d) q.difficulty = d;
    });
    abBankStatusAfterRender("Tagged " + idx.length + " question(s). Press Save to R2 to make it live.");
  }
  async function abBankAutoTag(){
    abBankSync();
    const e = abState.bankEdit; if (!e || abState.clsBusy) return;
    const st = document.getElementById("abEditStatus");
    const say = (t) => { if (st) st.textContent = t; };
    const retag = !!(document.getElementById("abClsRetag") || {}).checked;
    const ticked = abBankTickedIdx();
    let pool = ticked.length ? ticked : e.questions.map((q, i) => i).filter(i => abBankQShown(e.questions[i]));
    pool = pool.filter(i => e.questions[i] && (retag || !e.questions[i].bloom || !e.questions[i].difficulty));
    if (!pool.length) return say("Nothing to tag. Everything in view already has a Bloom level and difficulty (tick 'also re-tag' to redo them).");
    if (!confirm("Tag " + pool.length + " question(s)? Clear cases use free rules first; AI only for the rest. Nothing is saved until you press Save to R2.")) return;
    abState.clsBusy = true; abState.clsStop = false;
    let done = 0, failed = 0, ruleN = 0, fatal = "";
    // Zero-token rules first
    const needAi = [];
    pool.forEach(i => {
      const q = e.questions[i];
      const r = typeof pxRuleClassify === "function" ? pxRuleClassify(q) : null;
      if (r) {
        q.bloom = r.bloom; q.difficulty = r.difficulty;
        q.level = r.level || AB_BLOOM_TO_LEVEL[r.bloom] || q.level;
        const fl = Array.isArray(q.flags) ? q.flags.slice() : [];
        if (fl.indexOf("rule-tagged") < 0 && fl.length < 8) fl.push("rule-tagged");
        q.flags = fl;
        ruleN++; done++;
      } else needAi.push(i);
    });
    for (let p = 0; p < needAi.length; p += 8) {
      if (abState.clsStop) break;
      const batch = needAi.slice(p, p + 8);
      say("Tagging " + Math.min(ruleN + p + 8, pool.length) + " of " + pool.length + "… (" + ruleN + " free rules, " + (done - ruleN) + " AI" + (failed ? ", " + failed + " failed" : "") + ")");
      try {
        const data = await abClsCall({ mode: "classify-questions", items: batch.map(i => {
          const q = e.questions[i];
          return { i, cadre: q.cadre || e.cadre, topic: q.topic || e.subject, q: q.q || q.question || "", options: q.options || [], answer: q.answer, explanation: q.explanation || "" };
        }) });
        let ok = 0;
        (data.results || []).forEach(r => {
          const q = r && r.ok ? e.questions[r.i] : null;
          if (!q) return;
          q.bloom = r.bloom; q.difficulty = r.difficulty;
          if (!q.level) q.level = AB_BLOOM_TO_LEVEL[r.bloom];
          const fl = Array.isArray(q.flags) ? q.flags.slice() : [];
          if (fl.indexOf("ai-tagged") < 0 && fl.length < 8) fl.push("ai-tagged");
          q.flags = fl;
          ok++;
        });
        done += ok; failed += batch.length - ok;
      } catch (err) {
        if (err && err.fatal) { fatal = err.message; break; }
        failed += batch.length;
      }
    }
    abState.clsBusy = false;
    const stopped = abState.clsStop; abState.clsStop = false;
    abBankStatusAfterRender((fatal ? fatal + " " : "") + (stopped ? "Stopped. " : "") + "Tagged " + done + " (" + ruleN + " free rules, " + (done - ruleN) + " AI)" + (failed ? ", " + failed + " failed" : "") + ". Check the tags, then press Save to R2.");
  }

  function abBankQShown(q){
    const f = abState.bankFilter || {};
    if (f.topic && String((q && q.topic) || "(none)") !== f.topic) return false;
    if (f.bloom && String((q && q.bloom) || "__none__") !== f.bloom) return false;
    if (f.difficulty && String((q && q.difficulty) || "__none__") !== f.difficulty) return false;
    if (f.text) {
      const hay = ((q.q || q.question || "") + " " + (q.options || []).join(" ") + " " + (q.explanation || "")).toLowerCase();
      if (hay.indexOf(f.text.toLowerCase()) < 0) return false;
    }
    return true;
  }
  function abBankMoveBarHTML(qs){
    const f = abState.bankFilter || {};
    const counts = {};
    qs.forEach(q => { const k = String((q && q.topic) || "(none)"); counts[k] = (counts[k] || 0) + 1; });
    const bc = {}, dc = {};
    qs.forEach(q => { const b = (q && q.bloom) || "untagged", d = (q && q.difficulty) || "untagged"; bc[b] = (bc[b] || 0) + 1; dc[d] = (dc[d] || 0) + 1; });
    const sumB = AB_BLOOM.concat(["untagged"]).filter(k => bc[k]).map(k => (k === "untagged" ? k : abBloomLabel(k)) + " " + bc[k]).join(" · ");
    const sumD = AB_DIFF.concat(["untagged"]).filter(k => dc[k]).map(k => k + " " + dc[k]).join(" · ");
    const shown = qs.filter(abBankQShown).length;
    const picked = abBankTickedIdx().length;
    const topicOpts = abTopicList().map(t => `<option value="${abEsc(t)}">${abEsc(t)}</option>`).join("");
    const fOpts = (list, cur) => '<option value="">All</option>' + list.map(v => `<option value="${v}" ${cur === v ? "selected" : ""}>${abBloomLabel(v)}</option>`).join("") + `<option value="__none__" ${cur === "__none__" ? "selected" : ""}>not tagged yet</option>`;
    return `<div class="ab-box" style="margin:10px 0">
      <p class="ab-hint"><b>Find questions</b> — filter, tick what you want, then fix the topic or tag them below. Nothing is written until you press <b>Save to R2</b>.</p>
      <div class="ab-row">
        <div><label>Topic</label><select id="abBankFilterTopic" data-on-change="abBankSetFilter()">
          <option value="">All topics in this file (${qs.length})</option>
          ${Object.keys(counts).sort().map(k => `<option value="${abEsc(k)}" ${f.topic === k ? "selected" : ""}>${abEsc(k)} (${counts[k]})</option>`).join("")}
        </select></div>
        <div><label>Bloom level</label><select id="abBankFilterBloom" data-on-change="abBankSetFilter()">${fOpts(AB_BLOOM, f.bloom)}</select></div>
        <div><label>Difficulty</label><select id="abBankFilterDiff" data-on-change="abBankSetFilter()">${fOpts(AB_DIFF, f.difficulty)}</select></div>
        <div><label>Question contains (press Enter)</label><input type="text" id="abBankFilterText" value="${abEsc(f.text || "")}" placeholder="e.g. curriculum, teaching" data-on-change="abBankSetFilter()" /></div>
      </div>
      <p class="ab-hint">Showing ${shown} of ${qs.length} · ${picked} ticked<br>Bloom: ${abEsc(sumB)}<br>Difficulty: ${abEsc(sumD)}</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn-ghost" data-on-click="abBankTickShown(true)">Tick all shown</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abBankTickShown(false)">Untick all</button>
      </div>
      <p class="ab-hint" style="margin-top:12px"><b>Fix wrong topic</b></p>
      <div class="ab-row">
        <div><label>Move ticked questions to topic</label><select id="abBankMoveTo">${topicOpts}</select></div>
        <div style="align-self:flex-end"><button type="button" class="nck-btn" data-on-click="abBankMoveTicked()">Move ticked</button></div>
      </div>
      <p class="ab-hint" style="margin-top:12px"><b>Bloom's level and difficulty</b> — tag by hand, or use <b>Auto-tag</b> (free rules for clear fact/scenario cases, AI only for the rest). Tick "also re-tag" to fix banks that already have wrong tags. Nothing is live until Save to R2.</p>
      <div class="ab-row">
        <div><label>Set Bloom level on ticked</label><select id="abBulkBloom"><option value="">— leave unchanged —</option>${AB_BLOOM.map(v => `<option value="${v}">${abBloomLabel(v)}</option>`).join("")}</select></div>
        <div><label>Set difficulty on ticked</label><select id="abBulkDiff"><option value="">— leave unchanged —</option>${AB_DIFF.map(v => `<option value="${v}">${v}</option>`).join("")}</select></div>
        <div style="align-self:flex-end"><button type="button" class="nck-btn-ghost" data-on-click="abBankApplyTags()">Apply to ticked</button></div>
      </div>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abBankAutoTag()">Auto-tag with AI</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abStopClassify()">Stop</button>
        <label style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="abClsRetag" /> also re-tag questions that already have tags</label>
      </div>
    </div>`;
  }
  function abBankSetFilter(){
    abBankSync();
    const g = (id) => { const el = document.getElementById(id); return el ? el.value : ""; };
    abState.bankFilter = { topic: g("abBankFilterTopic"), bloom: g("abBankFilterBloom"), difficulty: g("abBankFilterDiff"), text: g("abBankFilterText").trim() };
    if (abState.tab === "banks") renderAdminBank();
  }
  function abBankTick(i, on){
    abState.bankSel = abState.bankSel || {};
    if (on) abState.bankSel[i] = true; else delete abState.bankSel[i];
  }
  function abBankTickShown(on){
    abBankSync();
    const e = abState.bankEdit; if (!e) return;
    abState.bankSel = on ? (abState.bankSel || {}) : {};
    if (on) e.questions.forEach((q, i) => { if (abBankQShown(q)) abState.bankSel[i] = true; });
    if (abState.tab === "banks") renderAdminBank();
  }
  function abBankMoveTicked(){
    abBankSync();
    const e = abState.bankEdit; if (!e) return;
    const dest = (document.getElementById("abBankMoveTo") || {}).value;
    const idx = Object.keys(abState.bankSel || {}).filter(k => abState.bankSel[k]).map(Number);
    const st = document.getElementById("abEditStatus");
    if (!dest) { if (st) st.textContent = "Choose the topic to move to."; return; }
    if (!idx.length) { if (st) st.textContent = "Tick at least one question first."; return; }
    if (!confirm("Change the topic of " + idx.length + " question(s) to \"" + dest + "\"? Nothing is written until you press Save to R2.")) return;
    idx.forEach(i => { if (e.questions[i]) e.questions[i].topic = dest; });
    abState.bankSel = {};
    abState.banksStatus = "Moved " + idx.length + " question(s) to " + dest + ". Press Save to R2 to make it live.";
    if (abState.tab === "banks") renderAdminBank();
    const st2 = document.getElementById("abEditStatus"); if (st2) st2.textContent = abState.banksStatus;
  }

  function abPatchBankQ(i, field, val){
    if (!abState.bankEdit || !abState.bankEdit.questions[i]) return;
    if (field === "answer") abState.bankEdit.questions[i].answer = parseInt(val, 10) || 0;
    else abState.bankEdit.questions[i][field] = val;
  }
  function abPatchBankOpts(i, val){
    if (!abState.bankEdit || !abState.bankEdit.questions[i]) return;
    abState.bankEdit.questions[i].options = String(val).split("\n").map(s => s.trim()).filter(Boolean);
  }
  function abCloseBankEdit(){
    abState.bankEdit = null; abState.bankSel = {}; abState.bankFilter = {};
    if (abState.tab === "banks") renderAdminBank();
  }

  async function abLoadBankFiles(){
    const st = document.getElementById("abBanksStatus");
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key) {
      abState.banksStatus = !api ? "NCK_BANK_API_URL missing." : "Unlock admin first.";
      if (abState.tab === "banks") renderAdminBank();
      return;
    }
    if (st) st.textContent = "Loading R2 files…";
    try {
      const r = await fetch(api + "/admin/files", { headers: { "Authorization": "Bearer " + key } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.banksStatus = data.error || ("HTTP " + r.status);
        abState.bankFiles = [];
        abState.bankTotals = null;
      } else {
        abState.bankFiles = Array.isArray(data.files) ? data.files : [];
        abState.bankTotals = {
          totalFiles: data.totalFiles != null ? data.totalFiles : abState.bankFiles.length,
          totalQuestions: data.totalQuestions != null ? data.totalQuestions : 0,
          subjects: Array.isArray(data.subjects) ? data.subjects : []
        };
        abState.banksStatus = "Files: " + abState.bankTotals.totalFiles + " · Questions in R2: " + abState.bankTotals.totalQuestions;
      }
    } catch (e) {
      abState.bankFiles = [];
      abState.banksStatus = "Could not list files: " + (e && e.message ? e.message : "error");
    }
    if (abState.tab === "banks") renderAdminBank();
    if (abState.tab === "r2pub") abR2FillDest();
  }

  async function abOpenBankFile(fileKey){
    const st = document.getElementById("abBanksStatus");
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key || !fileKey) return;
    if (st) st.textContent = "Opening " + fileKey + "…";
    try {
      const r = await fetch(api + "/admin/file?key=" + encodeURIComponent(fileKey), {
        headers: { "Authorization": "Bearer " + key }
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.banksStatus = data.error || ("HTTP " + r.status);
        if (abState.tab === "banks") renderAdminBank();
        return;
      }
      abState.bankSel = {}; abState.bankFilter = {};
      abState.bankEdit = {
        key: data.key || fileKey,
        subject: data.subject || "",
        title: data.title || "",
        cadre: data.cadre || "KRCHN",
        questions: Array.isArray(data.questions) ? data.questions.map(q => Object.assign({}, q)) : []
      };
      abState.banksStatus = "Editing " + (data.key || fileKey);
      if (abState.tab === "banks") renderAdminBank();
    } catch (e) {
      abState.banksStatus = "Open failed: " + (e && e.message ? e.message : "error");
      if (abState.tab === "banks") renderAdminBank();
    }
  }

  async function abSaveBankFile(){
    const edit = abState.bankEdit;
    const st = document.getElementById("abEditStatus") || document.getElementById("abBanksStatus");
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!edit || !api || !key) return;
    const subject = (document.getElementById("abEditSubject") || {}).value || edit.subject;
    const title = (document.getElementById("abEditTitle") || {}).value || edit.title;
    const cadre = (document.getElementById("abEditCadre") || {}).value || edit.cadre;
    if (st) st.textContent = "Saving…";
    try {
      const r = await fetch(api + "/admin/file", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({
          key: edit.key,
          subject, title, cadre,
          questions: edit.questions || []
        })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (st) st.textContent = data.error || ("Save failed " + r.status);
        return;
      }
      if (st) st.textContent = "Saved " + (data.questionCount != null ? data.questionCount : "") + " questions to " + (data.key || edit.key);
      abState.banksStatus = st.textContent;
    } catch (e) {
      if (st) st.textContent = "Save failed: " + (e && e.message ? e.message : "error");
    }
  }

  async function abDeleteBankQuestion(index){
    const edit = abState.bankEdit;
    if (!edit || !edit.questions || index < 0 || index >= edit.questions.length) return;
    if (!confirm("Delete question #" + (index + 1) + " from this file? Save afterwards to write R2.")) return;
    edit.questions.splice(index, 1); abState.bankSel = {};
    if (abState.tab === "banks") renderAdminBank();
  }

  /* ---------- Option audit: questions whose options give the answer away ---------- */
  function abAuditHTML(){
    const a = abState.audit;
    let html = `<div class="ab-box" style="margin:14px 0">
      <p class="ab-hint"><b>Option audit</b> — finds questions where the correct option is the longest, has extra words, or repeats stem wording the other options lack. These are the questions students can answer without knowing the content.</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abRunAudit()">${a && a.loading ? "Scanning…" : "Scan all banks"}</button>
      </div>
      <p class="ab-status" id="abAuditStatus">${abEsc((a && a.status) || "")}</p>`;
    if (a && a.data) {
      const d = a.data;
      const r = d.keyLengthRank || [0, 0, 0, 0];
      const four = r.reduce((x, y) => x + y, 0) || 1;
      const pct = (n) => Math.round((n / four) * 100) + "%";
      html += `<div class="ab-row" style="margin:10px 0">
        <div class="ab-box" style="flex:1;margin:0"><b>${d.flaggedCount}</b> of ${d.totalQuestions}<br><span class="ab-hint">questions flagged</span></div>
        <div class="ab-box" style="flex:1;margin:0"><b>${d.keyIsLongestPct}%</b><br><span class="ab-hint">key is the strictly longest option (about 25% is normal)</span></div>
      </div>
      <p class="ab-hint">Key length rank across all 4-option questions — shortest: ${pct(r[0])} · 2nd shortest: ${pct(r[1])} · 2nd longest: ${pct(r[2])} · longest: ${pct(r[3])}. A healthy bank is close to 25% each.</p>`;
      const files = (d.files || []).filter(f => f.flagged > 0);
      if (files.length) {
        html += `<div style="overflow-x:auto"><table class="ab-table"><thead><tr><th>File</th><th>Questions</th><th>Flagged</th><th></th></tr></thead><tbody>
          ${files.map(f => `<tr><td><code style="font-size:.78rem">${abEsc(f.file)}</code></td><td>${f.questions}</td><td><b>${f.flagged}</b></td>
          <td><button type="button" class="nck-btn-ghost" data-on-click="abAuditFilter(${abJsArg(f.file)})">Show</button></td></tr>`).join("")}
        </tbody></table></div>
        <div class="ab-acts" style="margin-top:8px">
          <button type="button" class="nck-btn-ghost" data-on-click="abAuditFilter('')">Show all files</button>
          <button type="button" class="nck-btn-ghost" data-on-click="abAuditToggleOnlyLongest()">${a.onlyLongest ? "Showing: key is longest only" : "Showing: all problems"} (toggle)</button>
        </div>`;
      }
      let list = d.flagged || [];
      if (a.file) list = list.filter(x => x.file === a.file);
      if (a.onlyLongest) list = list.filter(x => (x.problems || []).indexOf("key is the longest option") >= 0);
      const shown = a.shown || 25;
      html += `<p class="ab-hint" style="margin-top:12px">Showing ${Math.min(shown, list.length)} of ${list.length}${d.truncated ? " (scan capped at 600)" : ""}. Open a question to edit it, then press <b>Save to R2</b>.</p>`;
      html += list.slice(0, shown).map(x => `
        <div class="ab-q" style="margin-top:10px">
          <p class="ab-hint"><code style="font-size:.76rem">${abEsc(x.file)}</code> · #${x.index + 1} · ${abEsc(x.subject || "")} ${x.cadre ? "· " + abEsc(x.cadre) : ""}</p>
          <p><b>${abEsc(x.q)}</b></p>
          <div>${(x.options || []).map((o, i) => `<div style="padding:4px 8px;margin:3px 0;border-radius:6px;${i === x.answer ? "background:rgba(16,185,129,.15);font-weight:600" : ""}">
            ${String.fromCharCode(65 + i)}. ${abEsc(o)} <span class="ab-hint">(${(x.lengths || [])[i]} chars)</span>${i === x.answer ? " ✓" : ""}</div>`).join("")}</div>
          <p class="ab-hint">${(x.problems || []).map(p => `<span class="ab-pill warn">${abEsc(p)}</span>`).join(" ")}</p>
          <div class="ab-acts">
            <button type="button" class="nck-btn" data-on-click="abAuditRewrite(${abJsArg(x.file)}, ${x.index})">Rewrite with AI</button>
            <button type="button" class="nck-btn-ghost" data-on-click="abAuditOpen(${abJsArg(x.file)}, ${x.index})">Open &amp; edit by hand</button>
          </div>
          ${abAuditProposalHTML(x)}
        </div>`).join("");
      if (list.length > shown) html += `<div class="ab-acts" style="margin-top:10px"><button type="button" class="nck-btn-ghost" data-on-click="abAuditMore()">Show 25 more</button></div>`;
    }
    return html + `</div>`;
  }

  async function abRunAudit(){
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api || !key) { abState.audit = { status: !api ? "NCK_BANK_API_URL missing." : "Unlock admin first." }; renderAdminBank(); return; }
    abState.audit = Object.assign({}, abState.audit, { loading: true, status: "Scanning every bank file…" });
    renderAdminBank();
    try {
      const r = await fetch(api + "/admin/audit-options", { headers: { "Authorization": "Bearer " + key } });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        abState.audit = { status: (data.error || ("HTTP " + r.status)) + (r.status === 404 ? " — redeploy the updated nursevault-nck worker." : "") };
      } else {
        abState.audit = { data, shown: 25, file: "", onlyLongest: false, status: "Scan complete." };
      }
    } catch (e) {
      abState.audit = { status: "Scan failed: " + (e && e.message ? e.message : "error") };
    }
    if (abState.tab === "banks") renderAdminBank();
  }
  function abAuditFilter(file){ if (!abState.audit) return; abState.audit.file = file || ""; abState.audit.shown = 25; renderAdminBank(); }
  function abAuditMore(){ if (!abState.audit) return; abState.audit.shown = (abState.audit.shown || 25) + 25; renderAdminBank(); }
  function abAuditToggleOnlyLongest(){ if (!abState.audit) return; abState.audit.onlyLongest = !abState.audit.onlyLongest; abState.audit.shown = 25; renderAdminBank(); }
  function abAuditRwKey(file, idx){ return file + "#" + idx; }
  function abAuditFind(file, idx){
    const d = abState.audit && abState.audit.data;
    return d ? (d.flagged || []).find(x => x.file === file && x.index === idx) : null;
  }
  function abAuditProposalHTML(x){
    const rw = (abState.auditRw || {})[abAuditRwKey(x.file, x.index)];
    if (!rw) return "";
    if (rw.loading) return `<p class="ab-status">Rewriting and checking (about 20–60 seconds)…</p>`;
    if (rw.error) return `<p class="ab-status" style="color:#dc2626">${abEsc(rw.error)}</p>`;
    const p = rw.proposal;
    if (!p) return "";
    const lens = (p.options || []).map(o => o.length);
    const maxOther = Math.max.apply(null, lens.filter((_, i) => i !== p.answer));
    return `<div class="ab-box" style="margin-top:10px;border:1px solid rgba(16,185,129,.5)">
      <p class="ab-hint"><b>Proposed rewrite</b> — read it before saving. The AI had no source passage, so check the clinical facts.${p.flags && p.flags.length ? " Notes: " + abEsc(p.flags.join(", ")) : ""}</p>
      <p><b>${abEsc(p.q)}</b></p>
      ${(p.options || []).map((o, i) => `<div style="padding:4px 8px;margin:3px 0;border-radius:6px;${i === p.answer ? "background:rgba(16,185,129,.15);font-weight:600" : ""}">${String.fromCharCode(65 + i)}. ${abEsc(o)} <span class="ab-hint">(${o.length} chars)</span>${i === p.answer ? " ✓" : ""}</div>`).join("")}
      <p class="ab-hint">${lens[p.answer] <= maxOther ? "Key is no longer the longest option." : "Key is still slightly longer than the longest distractor."}</p>
      <label>Explanation</label>
      <p class="ab-hint" style="white-space:pre-wrap">${abEsc(p.explanation)}</p>
      <div class="ab-acts">
        <button type="button" class="nck-btn" data-on-click="abAuditAccept(${abJsArg(x.file)}, ${x.index})">${rw.saving ? "Saving…" : "Accept &amp; save to R2"}</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abAuditRewrite(${abJsArg(x.file)}, ${x.index})">Try again</button>
        <button type="button" class="nck-btn-ghost" data-on-click="abAuditDiscard(${abJsArg(x.file)}, ${x.index})">Discard</button>
      </div>
    </div>`;
  }
  function abAuditDiscard(file, idx){
    if (abState.auditRw) delete abState.auditRw[abAuditRwKey(file, idx)];
    renderAdminBank();
  }
  async function abAuditRewrite(file, idx){
    const key = abGetKey();
    const x = abAuditFind(file, idx);
    if (!key || !x) return;
    abState.auditRw = abState.auditRw || {};
    const k = abAuditRwKey(file, idx);
    abState.auditRw[k] = { loading: true };
    renderAdminBank();
    try {
      // fetch the full question (explanation is not in the audit list)
      const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
      const fr = await fetch(api + "/admin/file?key=" + encodeURIComponent(file), { headers: { "Authorization": "Bearer " + key } });
      const fd = await fr.json().catch(() => ({}));
      const full = fr.ok && Array.isArray(fd.questions) ? fd.questions[idx] : null;
      if (!full) throw new Error("Could not load that question from R2.");
      const res = await fetch(NCK_EXPLAIN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({
          mode: "rewrite-options",
          items: [{ q: full.q || full.question || "", options: full.options || [], answer: x.answer, explanation: full.explanation || "", problems: x.problems || [] }]
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || ("HTTP " + res.status) + (res.status === 400 ? " (rewrite needs exactly 4 options)" : ""));
      const r = (data.results || [])[0];
      if (!r || !r.ok) {
        abState.auditRw[k] = { error: "Could not produce a clean rewrite" + (r && r.note ? ": " + r.note : "") + ". Try again or edit by hand." };
      } else {
        abState.auditRw[k] = { proposal: r };
      }
    } catch (e) {
      abState.auditRw[k] = { error: "Rewrite failed: " + (e && e.message ? e.message : "error") };
    }
    if (abState.tab === "banks") renderAdminBank();
  }
  async function abAuditAccept(file, idx){
    const key = abGetKey();
    const x = abAuditFind(file, idx);
    const k = abAuditRwKey(file, idx);
    const rw = (abState.auditRw || {})[k];
    if (!key || !x || !rw || !rw.proposal) return;
    const p = rw.proposal;
    rw.saving = true;
    renderAdminBank();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    try {
      const fr = await fetch(api + "/admin/file?key=" + encodeURIComponent(file), { headers: { "Authorization": "Bearer " + key } });
      const fd = await fr.json().catch(() => ({}));
      const qs = fr.ok && Array.isArray(fd.questions) ? fd.questions : null;
      const cur = qs ? qs[idx] : null;
      if (!cur || String(cur.q || cur.question || "").slice(0, 500) !== x.q) throw new Error("The file changed since the scan. Run the scan again.");
      cur.q = p.q;
      cur.options = p.options;
      cur.answer = p.answer;
      cur.explanation = p.explanation;
      const sr = await fetch(api + "/admin/file", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify({ key: file, subject: fd.subject || "", title: fd.title || "", cadre: fd.cadre || "KRCHN", questions: qs })
      });
      const sd = await sr.json().catch(() => ({}));
      if (!sr.ok) throw new Error(sd.error || ("Save failed " + sr.status));
      const d = abState.audit.data;
      d.flagged = (d.flagged || []).filter(f => !(f.file === file && f.index === idx));
      d.flaggedCount = Math.max(0, (d.flaggedCount || 1) - 1);
      const fr2 = (d.files || []).find(f => f.file === file);
      if (fr2) fr2.flagged = Math.max(0, fr2.flagged - 1);
      delete abState.auditRw[k];
      abState.audit.status = "Saved to " + file + " (question #" + (idx + 1) + ").";
    } catch (e) {
      rw.saving = false;
      rw.error = null;
      abState.auditRw[k] = Object.assign({}, rw, { error: "Save failed: " + (e && e.message ? e.message : "error") });
    }
    if (abState.tab === "banks") renderAdminBank();
  }

  async function abAuditOpen(fileKey, index){
    await abOpenBankFile(fileKey);
    setTimeout(function(){
      const el = document.getElementById("abEditQ" + index);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.style.outline = "2px solid #f59e0b";
        el.style.borderRadius = "8px";
      }
    }, 120);
  }

  async function abLoadBanksCatalog(force){
    const stEl = () => document.getElementById("abBanksStatus");
    abState.banksStatus = "Loading catalog…";
    if (stEl()) stEl().textContent = abState.banksStatus;
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL && !NCK_BANK_API_URL.includes("REPLACE"))
      ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api) {
      abState.banks = [];
      abState.banksStatus = "NCK_BANK_API_URL is not set in the site.";
      if (abState.tab === "banks") renderAdminBank();
      return;
    }
    try {
      const r = await fetch(api + "/catalog", { method: "GET", mode: "cors" });
      const data = await r.json().catch(() => ({}));
      let sets = [];
      if (Array.isArray(data.sets)) sets = data.sets;
      else if (Array.isArray(data.catalog)) sets = data.catalog;
      else if (Array.isArray(data)) sets = data;
      else if (data.sets && typeof data.sets === "object") sets = Object.values(data.sets);
      abState.banks = sets.map(s => ({
        id: s.id || s.setId || s.key || "",
        title: s.title || s.name || s.subject || s.id || "",
        subject: s.subject || s.topic || "",
        cadre: s.cadre || s.level || "",
        questionCount: s.questionCount != null ? s.questionCount : (s.count != null ? s.count : (Array.isArray(s.questions) ? s.questions.length : null)),
        locked: !!(s.locked || s.access === "paid" && s.locked !== false),
        key: s.key || s.r2Key || ""
      }));
      abState.banksStatus = "Loaded " + abState.banks.length + " set(s).";
    } catch (e) {
      abState.banks = [];
      abState.banksStatus = "Could not load catalog: " + (e && e.message ? e.message : "error");
      if (typeof abLogError === "function") abLogError(abState.banksStatus, "", "nck-catalog");
    }
    if (abState.tab === "banks" || abState.tab === "overview") renderAdminBank();
  }

  async function abReloadBanksWorker(){
    const st = document.getElementById("abBanksStatus") || document.getElementById("abStatus");
    const key = abGetKey();
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL) ? NCK_BANK_API_URL.replace(/\/$/, "") : "";
    if (!api) { if (st) st.textContent = "NCK_BANK_API_URL missing."; return; }
    if (st) st.textContent = "Calling /reload…";
    try {
      const r = await fetch(api + "/reload", {
        method: "POST",
        headers: key ? { "Authorization": "Bearer " + key, "Content-Type": "application/json" } : { "Content-Type": "application/json" },
        body: "{}"
      });
      const data = await r.json().catch(() => ({}));
      if (st) st.textContent = r.ok
        ? ("Reload ok — sets: " + (data.sets != null ? data.sets : "?") + ", questions: " + (data.questions != null ? data.questions : "?"))
        : ("Reload failed: " + (data.error || r.status));
      await abLoadBanksCatalog(true);
    } catch (e) {
      if (st) st.textContent = "Reload failed: " + (e && e.message ? e.message : "error");
    }
  }


  async function abUnlock(){
    const el = document.getElementById("abKey");
    const st = document.getElementById("abStatus");
    const btn = document.getElementById("abUnlockBtn");
    const k = el ? el.value.trim() : "";
    if (!k || k.length < 8) {
      if (st) st.textContent = "Enter a key at least 8 characters (must match Worker ADMIN_KEY).";
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
    if (st) st.textContent = "Verifying key with AI Worker…";
    const url = (typeof NCK_EXPLAIN_URL === "string" && NCK_EXPLAIN_URL) ? NCK_EXPLAIN_URL.replace(/\/$/, "") : "";
    if (!url) {
      if (st) st.textContent = "Login failed: NCK_EXPLAIN_URL is not set in the site.";
      if (btn) { btn.disabled = false; btn.textContent = "Unlock"; }
      return;
    }
    try {
      const res = await fetch(url, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + k
        },
        body: JSON.stringify({ mode: "admin-check" })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || data.ok === false) {
        abClearKey();
        if (st) st.textContent = "Login failed: wrong admin key (Worker rejected it). Check ADMIN_KEY in Cloudflare → nursevault-ai-explain → Variables (no extra spaces).";
        if (btn) { btn.disabled = false; btn.textContent = "Unlock"; }
        return;
      }
      if (!res.ok) {
        abClearKey();
        if (st) st.textContent = "Login failed: Worker returned " + res.status + " — " + (data.error || "deploy the latest AI Worker with admin-check support.");
        if (btn) { btn.disabled = false; btn.textContent = "Unlock"; }
        return;
      }
      if (!data.ok) {
        abClearKey();
        if (st) st.textContent = "Login failed: " + (data.error || "unexpected response from Worker.");
        if (btn) { btn.disabled = false; btn.textContent = "Unlock"; }
        return;
      }
      abSetKey(k);
      abState.status = "";
      abState.tab = "overview";
      renderAdminBank();
      abRefreshOverview();
    } catch (e) {
      abClearKey();
      const tip = (e && e.message) ? String(e.message) : "network error";
      if (st) st.textContent = "Login failed: browser could not call the AI Worker (" + tip + "). Open " + url + " in a new tab, hard-refresh this page (Ctrl+Shift+R), and confirm ADMIN_KEY is set on nursevault-ai-explain.";
      if (btn) { btn.disabled = false; btn.textContent = "Unlock"; }
    }
  }

  function abLock(){
    abClearKey();
    // Full wipe so a later unlock never shows stale flags/users/files from the previous session.
    abState = {
      questions: [],
      status: "",
      tab: "overview",
      banks: null,
      banksStatus: "",
      banksLoaded: false,
      bankFiles: null,
      bankEdit: null,
      bankSel: {},
      bankFilter: {},
      audit: null,
      products: null,
      productsStatus: "",
      productPick: null,
      productFilter: "",
      counts: {},
      zipInfo: null,
      flags: null,
      flagsStatus: "",
      flagsLoaded: false,
      errors: null,
      errorsStatus: "",
      errorsLoaded: false,
      usersSnap: null,
      usersStatus: "",
      reviews: null,
      reviewsStatus: "",
      reviewsFilter: "pending",
      reviewsCounts: null,
      overviewStatus: "",
      form: abState.form || {},
      r2: null,
    };
    renderAdminBank();
  }

  function abReviewHTML(qs){
    const accepted = qs.filter(q => q._status === "accepted").length;
    const topics = abTopicList();
    const groups = abGroupList();
    return `
      <div class="ab-box">
        <h3 style="margin:0 0 10px">Review (${qs.length} drafted · <span id="abAcceptedCount">${accepted}</span> accepted)</h3>
        <div class="ab-acts" style="margin-bottom:14px">
          <button type="button" class="nck-btn" data-on-click="abAcceptAll()">Accept all</button>
          <button type="button" class="nck-btn" data-on-click="abPublish()">Publish accepted to R2</button>
          <button type="button" class="nck-btn-ghost" data-on-click="abExport()">Download accepted JSON</button>
          <button type="button" class="nck-btn-ghost" data-on-click="abClearDrafts()">Clear drafts</button>
        </div>
        ${qs.map((q, i) => `
          <div class="ab-q ${q._status || ""}" data-i="${i}" id="abQ${i}">
            <label>Question</label>
            <textarea data-on-change="abEdit(${i},'q',this.value)">${abEsc(q.q)}</textarea>
            <label>Options (one per line; first line = A / index 0)</label>
            <textarea data-on-change="abEditOpts(${i},this.value)">${abEsc((q.options||[]).join("\n"))}</textarea>
            <div class="ab-row">
              <div>
                <label>Correct answer index (0–${Math.max(0,(q.options||[]).length-1)})</label>
                <input type="text" value="${abEsc(q.answer)}" data-on-change="abEdit(${i},'answer',this.value,this)" />
              </div>
              <div>
                <label>Topic</label>
                <select data-on-change="abEdit(${i},'topic',this.value)">${topics.map(t => `<option value="${abEsc(t)}"${q.topic === t ? " selected" : ""}>${abEsc(t)}</option>`).join("")}</select>
              </div>
              <div>
                <label>Group</label>
                <select data-on-change="abEdit(${i},'group',this.value)">${groups.map(g => `<option value="${abEsc(g)}"${(q.group || "General") === g ? " selected" : ""}>${abEsc(g)}</option>`).join("")}</select>
              </div>
            </div>
            <label>Explanation</label>
            <textarea data-on-change="abEdit(${i},'explanation',this.value)">${abEsc(q.explanation)}</textarea>
            ${q.level ? `<div class="ab-hint" style="margin:8px 0 0"><span class="ab-pill${q.level === "recall" ? " warn" : ""}">${abEsc(q.level)}</span></div>` : ""}
            ${q.source_quote ? `<div class="ab-hint" style="margin:8px 0 0"><b>Source quote:</b> ${abEsc(q.source_quote)}</div>` : ""}
            ${(q.flags && q.flags.length) ? `<div class="ab-hint" style="margin:6px 0 0"><span class="ab-pill warn">${abEsc(q.flags.join(", "))}</span> ${q.flags.every(function (f) { return f === "auto-repaired"; }) ? "Rewritten automatically after a quality check. Give it a quick read." : "Check this item by hand before accepting."}</div>` : ""}
            <div class="ab-acts">
              <button type="button" class="nck-btn" data-on-click="abSetStatus(${i},'accepted')">${q.flags && q.flags.some(function (f) { return f !== "auto-repaired"; }) ? "Accept after review" : "Accept"}</button>
              <button type="button" class="nck-btn-ghost" data-on-click="abSetStatus(${i},'rejected')">Reject</button>
              <span class="ab-status ab-q-label" id="abLabel${i}">${q._status === "accepted" ? "Accepted" : q._status === "rejected" ? "Rejected" : "Pending"}</span>
            </div>
          </div>`).join("")}
      </div>`;
  }

  function abEdit(i, field, val, el){
    const q = abState.questions[i]; if (!q) return;
    if (field === "answer") {
      const v = String(val).trim().toUpperCase();
      const n = /^[0-3]$/.test(v) ? parseInt(v, 10) : /^[A-D]$/.test(v) ? v.charCodeAt(0) - 65 : -1;
      if (n >= 0 && n < (q.options || []).length) { q.answer = n; abMarkQuestionEdited(q); }
      else {
        if (el) el.value = q.answer;
        const st = document.getElementById("abStatus");
        if (st) st.textContent = "Correct answer must be 0-3 (or A-D). Kept the previous value.";
      }
    }
    else { q[field] = val; abMarkQuestionEdited(q); }
  }
  function abMarkQuestionEdited(q){
    q.flags = Array.isArray(q.flags) ? q.flags : [];
    if (!q.flags.includes("manually-edited-after-verification")) q.flags.push("manually-edited-after-verification");
    const i = (abState.questions || []).indexOf(q);
    if (q._status === "accepted") {
      q._status = "pending";
      if (i >= 0) abRefreshCard(i);
    }
    const card = i >= 0 ? document.getElementById("abQ" + i) : null;
    const acceptBtn = card && card.querySelector(".ab-acts .nck-btn");
    if (acceptBtn) acceptBtn.textContent = "Accept after review";
    const st = document.getElementById("abStatus");
    if (st) st.textContent = "This draft changed after AI verification. Recheck its source, key, options and explanation, then accept it individually.";
  }
  function abEditOpts(i, val){
    const q = abState.questions[i]; if (!q) return;
    q.options = String(val).split("\n").map(s => s.trim()).filter(Boolean);
    abMarkQuestionEdited(q);
  }

  function abRefreshCard(i){
    const q = abState.questions[i]; if (!q) return;
    const el = document.getElementById("abQ" + i);
    if (el) {
      el.classList.remove("accepted", "rejected", "pending");
      if (q._status) el.classList.add(q._status);
    }
    const lab = document.getElementById("abLabel" + i);
    if (lab) lab.textContent = q._status === "accepted" ? "Accepted" : q._status === "rejected" ? "Rejected" : "Pending";
    const cnt = document.getElementById("abAcceptedCount");
    if (cnt) cnt.textContent = String((abState.questions || []).filter(x => x._status === "accepted").length);
  }

  function abSetStatus(i, st){
    const q = abState.questions[i]; if (!q) return;
    q._status = st;
    abRefreshCard(i);
    if (st === "accepted" && Array.isArray(q.flags) && q.flags.some(function (f) { return f !== "auto-repaired"; })) {
      const status = document.getElementById("abStatus");
      if (status) status.textContent = "Accepted after manual review. This item has quality flags; check its source quote, key, options and explanation before publishing.";
    }
  }
  function abQuestionForExport(q){
    const out = Object.assign({}, q || {});
    delete out._status;
    delete out._qualityVerified;
    delete out._needsReview;
    return out;
  }
  function abQuestionPublishError(q){
    const options = Array.isArray(q && q.options) ? q.options.map(function (o) { return String(o || "").trim(); }) : [];
    if (!q || !String(q.q || "").trim()) return "A question stem is empty.";
    if (options.length !== 4 || options.some(function (o) { return !o; })) return "Every question must have exactly four non-empty options.";
    if (new Set(options.map(function (o) { return o.toLowerCase().replace(/\s+/g, " ").trim(); })).size !== 4) return "A question has repeated options.";
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return "A question has an invalid answer index.";
    if (!["KRCHN", "BScN"].includes(String(q.cadre || ""))) return 'Each question must be tagged exactly "KRCHN" or "BScN".';
    if (!["recall", "application", "analysis"].includes(String(q.level || ""))) return "A question is missing its cognitive-level tag.";
    if (!abTopicList().includes(String(q.topic || ""))) return "A question has a topic that is not in the existing NCK topic list.";
    if (!abGroupList().includes(String(q.group || "General"))) return "A question has a group that is not in the NCK group list.";
    const quote = String(q.source_quote || "").trim();
    if (!quote || quote.split(/\s+/).filter(Boolean).length >= 25) return "A question needs an exact source quote under 25 words.";
    if (!String(q.explanation || "").trim()) return "A question is missing its explanation.";
    return "";
  }
  function abAcceptAll(){
    const questions = Array.isArray(abState.questions) ? abState.questions : [];
    if (!questions.length) {
      abState.status = "There are no drafts to accept.";
      const emptyStatus = document.getElementById("abStatus");
      if (emptyStatus) emptyStatus.textContent = abState.status;
      return;
    }
    const flagged = questions.filter(function (q) {
      return Array.isArray(q.flags) && q.flags.some(function (f) { return f !== "auto-repaired"; });
    }).length;
    if (flagged && !window.confirm("Accept all " + questions.length + " draft(s), including " + flagged + " with quality flags? Review those flags before publishing. Continue?")) {
      abState.status = "No drafts changed. Review flagged questions individually, or click Accept all and confirm to accept the full batch.";
      const cancelStatus = document.getElementById("abStatus");
      if (cancelStatus) cancelStatus.textContent = abState.status;
      return;
    }
    questions.forEach((q, i) => {
      q._status = "accepted";
      abRefreshCard(i);
    });
    abState.status = "Accepted all " + questions.length + " draft(s)." + (flagged ? " " + flagged + " carry quality flags; review them before publishing." : "");
    const st = document.getElementById("abStatus");
    if (st) st.textContent = abState.status;
  }
  window.abAcceptAll = abAcceptAll;
  function abClearDrafts(){
    abSaveForm();
    abState.questions = [];
    abState.status = "";
    renderAdminBank();
  }


  async function abPublish(){
    const st = document.getElementById("abStatus");
    const list = (abState.questions || []).filter(q => q._status === "accepted").map(abQuestionForExport);
    if (!list.length) {
      if (st) st.textContent = "Accept at least one question before publishing.";
      return;
    }
    const invalid = list.map(abQuestionPublishError).find(Boolean);
    if (invalid) {
      if (st) st.textContent = "Cannot publish: " + invalid + " Correct it, then accept the question again.";
      return;
    }
    if (list.some(function (q) { return q.cadre !== list[0].cadre; })) {
      if (st) st.textContent = "Cannot publish a mixed-cadre batch. Keep KRCHN and BScN questions in separate banks.";
      return;
    }
    const key = abGetKey();
    if (!key) {
      if (st) st.textContent = "Admin key missing. Unlock again.";
      return;
    }
    const api = (typeof NCK_BANK_API_URL === "string" && NCK_BANK_API_URL && !NCK_BANK_API_URL.includes("REPLACE"))
      ? NCK_BANK_API_URL.replace(/\/$/, "")
      : "";
    if (!api) {
      if (st) st.textContent = "NCK_BANK_API_URL is not set — cannot publish to R2.";
      return;
    }
    const topic = (list[0] && list[0].topic) || (document.getElementById("abTopic") || {}).value || "General";
    const cadre = (list[0] && list[0].cadre) || (abState.form && abState.form.cadre) || "KRCHN";
    const safe = String(topic).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "bank";
    // Unique name every publish so we APPEND banks instead of overwriting the same daily file
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
    const rnd = Math.random().toString(36).slice(2, 6);
    const filename = "nck-" + safe + "-" + stamp + "-" + rnd + ".json";
    if (st) st.textContent = "Publishing " + list.length + " questions to R2…";
    try {
      const res = await fetch(api + "/publish-bank", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + key
        },
        body: JSON.stringify({
          filename,
          subject: topic,
          topic,
          cadre,
          title: topic + " — generated",
          questions: list
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        const msg = "Publish failed: " + (data.error || ("HTTP " + res.status)) +
          (res.status === 401 ? " — set the same ADMIN_KEY on nursevault-nck Worker." : "");
        if (st) st.textContent = msg;
        if (typeof abLogError === "function") abLogError(msg, data.error || "", "publish-bank");
        return;
      }
      if (st) st.textContent = "Published " + (data.questionCount || list.length) +
        " questions to R2 as " + (data.key || filename) + "." +
        (data.skipped ? (" " + data.skipped + " skipped (did not meet the publish checks).") : "") +
        ((data.warnings && data.warnings.length) ? (" " + data.warnings.length + " explanation(s) mention option letters: fix them in Banks.") : "") +
        " Refreshing Banks…";
      // Update admin counters immediately
      try {
        if (typeof abLoadBankFiles === "function") await abLoadBankFiles();
        if (typeof abLoadBanksCatalog === "function") await abLoadBanksCatalog(true);
        if (typeof abReloadBanksWorker === "function") await abReloadBanksWorker();
      } catch (e2) {}
      const tot = abState.bankTotals && abState.bankTotals.totalQuestions != null
        ? abState.bankTotals.totalQuestions
        : null;
      if (st) st.textContent = "Published " + (data.questionCount || list.length) +
        " questions → " + (data.key || filename) +
        (tot != null ? (". R2 total now " + tot + " questions.") : ". Banks list updated.") +
        (data.skipped ? (" " + data.skipped + " skipped (did not meet the publish checks).") : "") +
        ((data.warnings && data.warnings.length) ? (" " + data.warnings.length + " explanation(s) mention option letters: fix them in Banks.") : "");
    } catch (e) {
      const msg = "Publish failed: " + (e && e.message ? e.message : "network error");
      if (st) st.textContent = msg;
      if (typeof abLogError === "function") abLogError(msg, "", "publish-bank");
    }
  }

  function abExport(){
    const list = (abState.questions || []).filter(q => q._status === "accepted").map(abQuestionForExport);
    if (!list.length) {
      const st = document.getElementById("abStatus");
      if (st) st.textContent = "Accept at least one question before downloading.";
      return;
    }
    const blob = new Blob([JSON.stringify({ questions: list }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nck-bank-generated.json";
    a.click();
    URL.revokeObjectURL(a.href);
    const st = document.getElementById("abStatus");
    if (st) st.textContent = "Downloaded " + list.length + " questions. Upload the file to R2 under nck-banks/.";
  }

  function abCapSource(text){
    const t = String(text || "").replace(/\u0000/g, " ").trim();
    const max = 25000;
    if (t.length > max) return t.slice(0, max);
    return t;
  }

  function abApplySource(text, fileName){
    const ta = document.getElementById("abSource");
    const st = document.getElementById("abStatus");
    const full = String(text || "");
    const capped = abCapSource(full);
    if (!capped) {
      if (st) st.textContent = "No readable text found in " + (fileName || "file") + ".";
      return;
    }
    if (ta) ta.value = capped;
    if (st) {
      st.textContent = "Loaded " + (fileName || "file") +
        (full.length > 25000 ? " (trimmed to 25,000 characters)." : " (" + full.length + " characters).");
    }
  }

  function abLoadScript(src){
    return new Promise(function(resolve, reject){
      const existing = document.querySelector('script[data-ab-src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute("data-ab-ready") === "1") return resolve();
        existing.addEventListener("load", function(){ resolve(); });
        existing.addEventListener("error", function(){ reject(new Error("Failed to load " + src)); });
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.setAttribute("data-ab-src", src);
      s.onload = function(){ s.setAttribute("data-ab-ready", "1"); resolve(); };
      s.onerror = function(){ reject(new Error("Failed to load " + src)); };
      document.head.appendChild(s);
    });
  }

  async function abExtractPdf(arrayBuffer){
    // pdf.js from cdnjs
    await abLoadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
    const pdfjsLib = window["pdfjs-dist/build/pdf"] || window.pdfjsLib;
    if (!pdfjsLib) throw new Error("PDF library not available");
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const maxPages = Math.min(doc.numPages, 40);
    const parts = [];
    for (let p = 1; p <= maxPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();
      const line = (content.items || []).map(function(it){ return it.str || ""; }).join(" ");
      if (line.trim()) parts.push(line.trim());
    }
    return parts.join("\n\n");
  }

  async function abExtractDocx(arrayBuffer){
    await abLoadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
    if (!window.mammoth) throw new Error("Word library not available");
    const result = await window.mammoth.extractRawText({ arrayBuffer: arrayBuffer });
    return (result && result.value) || "";
  }

  async function abExtractPptx(arrayBuffer){
    await abLoadScript("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js");
    if (!window.JSZip) throw new Error("ZIP library not available for PowerPoint");
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const slideNames = Object.keys(zip.files)
      .filter(function(n){ return /^ppt\/slides\/slide\d+\.xml$/i.test(n); })
      .sort(function(a, b){
        const na = parseInt((a.match(/slide(\d+)/i) || [])[1] || "0", 10);
        const nb = parseInt((b.match(/slide(\d+)/i) || [])[1] || "0", 10);
        return na - nb;
      });
    if (!slideNames.length) throw new Error("No slides found in this PowerPoint file");
    const parts = [];
    for (let s = 0; s < slideNames.length; s++) {
      const xml = await zip.files[slideNames[s]].async("string");
      // Extract text from a:t nodes (DrawingML text runs)
      const texts = [];
      const re = /<a:t(?:>|\s[^>]*>)([\s\S]*?)<\/a:t>/gi;
      let m;
      while ((m = re.exec(xml)) !== null) {
        const piece = String(m[1] || "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .trim();
        if (piece) texts.push(piece);
      }
      if (texts.length) {
        parts.push("Slide " + (s + 1) + ":\n" + texts.join(" "));
      }
    }
    const out = parts.join("\n\n").trim();
    if (!out) throw new Error("No readable text in this PowerPoint (may be image-only slides)");
    return out;
  }


  async function abLoadFile(input){
    const file = input && input.files && input.files[0];
    const st = document.getElementById("abStatus");
    if (!file) return;
    const name = (file.name || "").toLowerCase();
    if (/\.(xlsx?|zip|png|jpe?g|gif|webp)$/i.test(name) || (/\.ppt$/i.test(name) && !/\.pptx$/i.test(name))) {
      if (st) st.textContent = "Unsupported type. Use .txt, .md, .pdf, .docx, or .pptx.";
      input.value = "";
      return;
    }
    // Allow larger binaries (PDF/DOCX) but still cap extracted text
    if (file.size > 12 * 1024 * 1024) {
      if (st) st.textContent = "File too large (max about 12 MB).";
      input.value = "";
      return;
    }
    if (st) st.textContent = "Reading " + file.name + "…";
    try {
      if (/\.pdf$/i.test(name) || file.type === "application/pdf") {
        const buf = await file.arrayBuffer();
        if (st) st.textContent = "Extracting text from PDF…";
        const text = await abExtractPdf(buf);
        abApplySource(text, file.name);
      } else if (/\.docx$/i.test(name) || /wordprocessingml/.test(file.type || "")) {
        const buf = await file.arrayBuffer();
        if (st) st.textContent = "Extracting text from Word…";
        const text = await abExtractDocx(buf);
        abApplySource(text, file.name);
      } else if (/\.pptx$/i.test(name) || /presentationml\.presentation/.test(file.type || "")) {
        const buf = await file.arrayBuffer();
        if (st) st.textContent = "Extracting text from PowerPoint…";
        const text = await abExtractPptx(buf);
        abApplySource(text, file.name);
      } else if (/\.ppt$/i.test(name) && !/\.pptx$/i.test(name)) {
        if (st) st.textContent = "Old .ppt format is not supported. Save as .pptx or export text/PDF, or paste the text.";
        input.value = "";
      } else if (/\.doc$/i.test(name)) {
        if (st) st.textContent = "Old .doc format is not supported. Save as .docx or .txt, or paste the text.";
        input.value = "";
      } else {
        // plain text family
        const text = await new Promise(function(resolve, reject){
          const reader = new FileReader();
          reader.onload = function(){ resolve(String(reader.result || "")); };
          reader.onerror = function(){ reject(new Error("read failed")); };
          reader.readAsText(file);
        });
        abApplySource(text, file.name);
      }
    } catch (e) {
      if (st) st.textContent = "Could not read " + file.name + ": " + (e && e.message ? e.message : "error") +
        ". Try exporting as .txt or paste the text.";
    }
    input.value = "";
  }


  function abSourceFingerprint(text) {
    const t = String(text || "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 400);
    let h = 0;
    for (let i = 0; i < t.length; i++) h = ((h << 5) - h + t.charCodeAt(i)) | 0;
    return "src_" + (h >>> 0).toString(16);
  }

  function abNormalizeStem(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\b(the|a|an|patient|nurse|which|what|when|where|how|most|first|priority|appropriate|following)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
  }

  function abLoadAvoidForSource(source) {
    try {
      const key = "nv_avoid_" + abSourceFingerprint(source);
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (x) { return typeof x === "string" && x.length > 15; }).slice(-120) : [];
    } catch (e) { return []; }
  }

  function abSaveAvoidForSource(source, stems) {
    try {
      const key = "nv_avoid_" + abSourceFingerprint(source);
      const normSeen = {};
      const out = [];
      (stems || []).forEach(function (s) {
        const n = abNormalizeStem(s);
        if (!n || n.length < 12) return;
        if (normSeen[n]) return;
        normSeen[n] = 1;
        out.push(String(s).trim().slice(0, 200));
      });
      localStorage.setItem(key, JSON.stringify(out.slice(-120)));
      abState.avoidStems = out.slice(-120);
    } catch (e) {}
  }

  async function abGenerate(){
    const key = abGetKey();
    if (!key) { renderAdminBank(); return; }
    abSaveForm();
    const source = (document.getElementById("abSource") || {}).value || "";
    const cadres = abCheckedValues("abCadre");
    const cadre = cadres.indexOf("BScN") >= 0 ? "BScN" : (cadres[0] || "KRCHN");
    const topic = (document.getElementById("abTopic") || {}).value || "General";
    const group = (document.getElementById("abGroup") || {}).value || "General";
    const count = parseInt((document.getElementById("abCount") || {}).value || "8", 10);
    const blooms = abCheckedValues("abBloom");
    const difficulties = abCheckedValues("abDifficulty");
    const bloom = blooms[0] || "";
    const difficulty = difficulties[0] || "";
    const st = document.getElementById("abStatus");
    const busy = document.getElementById("abBusy");
    const btn = document.getElementById("abGenBtn");
    if (source.trim().length < 80) {
      if (st) st.textContent = "Paste a longer source passage first.";
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Generating…"; }
    if (st) st.textContent = "";
    if (busy) {
      busy.style.display = "block";
      busy.textContent = "Generating " + count + " questions — often 30–90 seconds. Please wait…";
    }
    const started = Date.now();
    const tick = setInterval(() => {
      if (!busy) return;
      const s = Math.round((Date.now() - started) / 1000);
      busy.textContent = "Generating " + count + " questions… " + s + "s elapsed. Keep this tab open.";
    }, 1000);
    try {
      const res = await fetch(NCK_EXPLAIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + key
        },
        body: JSON.stringify({
          mode: "generate-mcq",
          sourceText: source,
          cadre, cadres: cadres.length ? cadres : [cadre],
          topic, group, count,
          bloom: bloom || undefined,
          blooms: blooms.length ? blooms : undefined,
          difficulty: difficulty || undefined,
          difficulties: difficulties.length ? difficulties : undefined,
          avoidStems: (function () {
            const fromStore = abLoadAvoidForSource(source);
            const fromDrafts = (abState.questions || []).map(function (q) { return q && q.q; }).filter(Boolean);
            const fromMem = Array.isArray(abState.avoidStems) ? abState.avoidStems : [];
            const all = fromStore.concat(fromDrafts).concat(fromMem);
            const seen = {};
            const out = [];
            for (let i = 0; i < all.length; i++) {
              const s = String(all[i] || "").trim();
              if (s.length < 15) continue;
              const k = abNormalizeStem(s);
              if (!k || seen[k]) continue;
              seen[k] = 1;
              out.push(s);
              if (out.length >= 80) break;
            }
            return out;
          })()
        })
      });
      const data = await res.json().catch(() => ({}));
      clearInterval(tick);
      if (!res.ok) {
        abState.status = (data.error || ("Request failed (" + res.status + ")")) +
          (data.detail ? (" — " + String(data.detail).slice(0, 160)) : "") +
          " Tip: if it fails, retry or shorten the source.";
        if (typeof abLogError === "function") abLogError(abState.status, data.detail || "", "generate-mcq");
        if (busy) busy.style.display = "none";
        if (btn) { btn.disabled = false; btn.textContent = "Generate questions"; }
        if (st) st.textContent = abState.status;
        return;
      }
      const list = Array.isArray(data.questions) ? data.questions : [];
      abState.questions = list.map(q => Object.assign({}, q, {
        _status: "pending",
        topic: q.topic || topic,
        group: q.group || group,
        cadre: q.cadre || cadre,
        bloom: q.bloom || bloom || "",
        difficulty: q.difficulty || difficulty || "",
        level: q.level || (bloom === "remember" || bloom === "understand" ? "recall" : bloom === "apply" ? "application" : bloom === "analyze" || bloom === "evaluate" ? "analysis" : q.level || "")
      }));
      // Persist stems for this source (survives refresh) so repeats are blocked
      const prev = abLoadAvoidForSource(source);
      const merged = prev.concat(list.map(function (q) { return q && q.q; }).filter(Boolean));
      abSaveAvoidForSource(source, merged);
      const dropped = data.droppedByVerifier != null ? data.droppedByVerifier : 0;
      const vs = data.verifier || (data.verified ? "ran" : "");
      const why = data.stats && data.stats.dropped ? Object.keys(data.stats.dropped).map(function (k) { return k + " " + data.stats.dropped[k]; }).join(", ") : "";
      const verNote =
        vs === "ran" ? (dropped > 0 ? (" Verifier removed " + dropped + " weak item(s).") : " Verifier passed.")
        : vs === "partial" ? " Some candidates failed to complete every check and were discarded; review any flags on returned drafts."
        : vs === "unavailable" ? " The independent verifier was unavailable, so no draft was cleared. Retry when the verifier is available."
        : vs === "skipped" ? " Verifier skipped."
        : "";
      const whyNote = why ? (" Filtered: " + why + ".") : "";
      const repNote = (data.stats && data.stats.repaired) ? (" Auto-rewrote " + data.stats.repaired + " weak item(s).") : "";
      const shortNote = (data.requested && list.length < data.requested) ? (" Asked for " + data.requested + ", " + list.length + " passed the checks.") : "";
      const tk = data.stats && data.stats.tokens ? data.stats.tokens : null;
      const tokNote = tk ? (" Used " + (tk.input + tk.output).toLocaleString() + " tokens (" + tk.input.toLocaleString() + " in, " + tk.output.toLocaleString() + " out) over " + (data.stats.modelCalls || 0) + " model calls.") : "";
      const detNote = (data.detail && list.length < (data.requested || 0)) ? (" " + data.detail) : "";
      const avoidN = abLoadAvoidForSource(source).length;
      abState.status = list.length
        ? ("Drafted " + list.length + " in " + Math.round((Date.now() - started) / 1000) + "s." + verNote +
           " Avoiding " + avoidN + " prior stem(s) for this source." + shortNote + repNote + whyNote + tokNote + detNote + " Review below.")
        : ("No questions returned." + verNote + whyNote + detNote + tokNote + " Open the browser console or send me the 'Filtered' list above if this keeps happening.");
      renderAdminBank();
    } catch (e) {
      clearInterval(tick);
      abState.status = "Could not reach the AI Worker.";
      if (typeof abLogError === "function") abLogError(abState.status, String(e && e.message || e), "generate-mcq");
      if (busy) busy.style.display = "none";
      if (btn) { btn.disabled = false; btn.textContent = "Generate questions"; }
      if (st) st.textContent = abState.status;
    }
  }



  // Boot
  document.addEventListener("DOMContentLoaded", function () {
    try { openAdminBankPage(); } catch (e) { console.error(e); }
  });
  
