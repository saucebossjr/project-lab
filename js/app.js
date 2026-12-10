(function () {
  const grid = document.getElementById("grid");
  const search = document.getElementById("search");
  const tagBox = document.getElementById("tags");
  const count = document.getElementById("count");
  const empty = document.getElementById("empty");
  const repoLink = document.getElementById("repoLink");

  if (typeof SITE_REPO === "string" && !SITE_REPO.includes("YOUR-USERNAME")) {
    repoLink.href = SITE_REPO;
  } else {
    repoLink.hidden = true;
  }

  const projects = [...PROJECTS].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const allTags = [...new Set(projects.flatMap(p => p.tags || []))].sort();
  let activeTag = "all";

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderTags() {
    tagBox.innerHTML = ["all", ...allTags].map(t =>
      `<button class="tag${t === activeTag ? " on" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`
    ).join("");
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const shown = projects.filter(p => {
      const tagOk = activeTag === "all" || (p.tags || []).includes(activeTag);
      const text = `${p.title} ${p.desc} ${(p.tags || []).join(" ")}`.toLowerCase();
      return tagOk && (!q || text.includes(q));
    });

    grid.innerHTML = shown.map(p => `
      <article class="card">
        <div class="card-icon" aria-hidden="true">${esc(p.emoji || "📦")}</div>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.desc)}</p>
        <ul class="card-tags">${(p.tags || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="card-actions">
          <a class="btn small" href="${esc(p.url)}">Try it →</a>
          ${p.source ? `<a class="btn small ghost" href="${esc(p.source)}" target="_blank" rel="noopener">Source</a>` : ""}
        </div>
      </article>`).join("");

    count.textContent = `${shown.length} of ${projects.length} project${projects.length === 1 ? "" : "s"}`;
    empty.hidden = shown.length > 0;
  }

  tagBox.addEventListener("click", e => {
    const b = e.target.closest("button[data-tag]");
    if (!b) return;
    activeTag = b.dataset.tag;
    renderTags();
    render();
  });
  search.addEventListener("input", render);

  renderTags();
  render();
})();
