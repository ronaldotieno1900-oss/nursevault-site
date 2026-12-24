// Admin page for the notes Vault Tutor answers from. The key stays in this tab only.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let editing = "";

  async function call(payload) {
    $("status").textContent = "Working…";
    try {
      const res = await fetch("https://ai.nursevault.co.ke", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + $("key").value.trim() },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.notes) { $("status").textContent = data.error || "Failed (" + res.status + ")"; return false; }
      show(data.notes);
      $("status").textContent = data.notes.length + " note(s).";
      return true;
    } catch (e) {
      $("status").textContent = "Could not reach the AI worker.";
      return false;
    }
  }

  function clearForm() {
    editing = "";
    ["title", "keywords", "text"].forEach((id) => { $(id).value = ""; });
  }

  function button(label, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = fn;
    return b;
  }

  function show(notes) {
    $("list").textContent = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      const name = document.createElement("strong");
      const keys = document.createElement("small");
      name.textContent = n.title;
      keys.textContent = n.keywords.join(", ");
      li.append(name, keys,
        button("Edit", () => {
          editing = n.id;
          $("title").value = n.title;
          $("keywords").value = n.keywords.join(", ");
          $("text").value = n.text;
          $("title").scrollIntoView();
        }),
        button("Delete", () => {
          if (confirm("Delete this note?")) call({ mode: "tutor-notes-delete", id: n.id });
        }));
      $("list").append(li);
    });
  }

  $("load").onclick = () => call({ mode: "tutor-notes-list" });
  $("reset").onclick = clearForm;
  $("save").onclick = async () => {
    const ok = await call({
      mode: "tutor-notes-save", id: editing, title: $("title").value, text: $("text").value,
      keywords: $("keywords").value.split(","),
    });
    if (ok) clearForm();
  };
})();
