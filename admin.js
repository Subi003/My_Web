(() => {
  "use strict";
  const apiBase = (window.PORTFOLIO_API_BASE || "").replace(/\/$/, "");
  const $ = (selector) => document.querySelector(selector);
  const loginPanel = $("#loginPanel");
  const passwordPanel = $("#passwordPanel");
  const dashboard = $("#dashboard");
  const tokenKey = "portfolio-admin-session";
  let projects = [];
  if (!apiBase) {
    $("#loginForm button[type=submit]").disabled = true;
    showNotice("#loginNotice", "Admin API is not connected yet. Deploy the Worker and set its URL in api-config.js.", true);
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }

  async function request(path, options = {}) {
    if (!apiBase) throw new Error("API is not configured yet. Set PORTFOLIO_API_BASE in api-config.js after deploying the Worker.");
    const token = sessionStorage.getItem(tokenKey);
    const headers = { "content-type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${apiBase}/api${path}`, { ...options, headers, credentials: "omit" });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) sessionStorage.removeItem(tokenKey);
      throw new Error(result.error || `Request failed (${response.status}).`);
    }
    return result;
  }

  function recordActivity(message) {
    const key="portfolio-admin-activity";
    let history=[]; try { history=JSON.parse(sessionStorage.getItem(key)||"[]"); } catch {}
    history.unshift({message,at:new Date().toISOString()}); history=history.slice(0,30);
    try { sessionStorage.setItem(key,JSON.stringify(history)); } catch {}
    const list=$("#activityHistoryList");
    if(list) list.innerHTML=history.map(item=>`<li><time datetime="${escapeHtml(item.at)}">${escapeHtml(new Date(item.at).toLocaleString())}</time> — ${escapeHtml(item.message)}</li>`).join("");
  }

  function showNotice(selector, text, isError = true) {
    const target = $(selector);
    target.textContent = text;
    target.dataset.kind = isError ? "error" : "success";
  }

  async function checkSession() {
    if (!sessionStorage.getItem(tokenKey)) return;
    try {
      const current = await request("/admin/session");
      loginPanel.hidden = true;
      if (current.mustChangePassword) passwordPanel.hidden = false;
      else await showDashboard();
    } catch { sessionStorage.removeItem(tokenKey); }
  }

  $("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    showNotice("#loginNotice", "Signing in…", false);
    try {
      const result = await request("/admin/login", { method: "POST", body: JSON.stringify({ username: form.get("username"), password: form.get("password") }) });
      sessionStorage.setItem(tokenKey, result.token);
      loginPanel.hidden = true;
      if (result.mustChangePassword) passwordPanel.hidden = false;
      else await showDashboard();
    } catch (error) { showNotice("#loginNotice", error.message); }
  });

  $("#passwordForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await request("/admin/password", { method: "POST", body: JSON.stringify({ currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") }) });
      passwordPanel.hidden = true;
      await showDashboard();
    } catch (error) { showNotice("#passwordNotice", error.message); }
  });

  async function showDashboard() {
    passwordPanel.hidden = true;
    dashboard.hidden = false;
    recordActivity("Admin dashboard opened");
    await loadProjects();
  }

  async function loadProjects() {
    $("#syncStatus").textContent = "Loading your GitHub repositories and README files…";
    try {
      const result = await request("/admin/projects");
      projects = result.projects || [];
      $("#syncStatus").textContent = `${projects.length} repositories · last synced ${result.syncedAt ? new Date(result.syncedAt).toLocaleString() : "just now"}. New repositories sync every 15 minutes.`;
      renderProjects();
    } catch (error) { $("#syncStatus").textContent = error.message; }
  }

  function projectCard(repo) {
    const setting = repo.settings || {};
    const title = setting.title || repo.name;
    const summary = setting.description || repo.summary || repo.description || "No README summary found yet.";
    const language = [repo.language, ...(repo.topics || [])].filter(Boolean).join(" · ");
    return `<article class="project-card ${repo.private ? "private" : ""}" data-name="${escapeHtml(`${repo.full_name} ${title} ${summary}`.toLowerCase())}">
      <div class="project-card-head"><label><input data-bulk-select type="checkbox" aria-label="Select project"></label><div><h2>${escapeHtml(title)}</h2><div class="project-name">${escapeHtml(repo.full_name)}${language ? ` · ${escapeHtml(language)}` : ""}</div></div><span class="visibility-badge ${repo.private ? "private" : ""}">${repo.private ? "Private" : "Public"}</span></div>
      <p class="readme-summary">${escapeHtml(summary)}</p>
      <div class="project-controls">
        <label class="check-row"><input data-field="visible" type="checkbox" ${setting.visible ? "checked" : ""}> Show on website</label>
        <label class="check-row"><input data-field="featured" type="checkbox" ${setting.featured ? "checked" : ""}> Feature this project</label>
        <label>Priority (higher first)<input data-field="priority" type="number" min="-100" max="100" value="${Number(setting.priority) || 0}"></label>
        <label class="check-row"><input data-field="includeLink" type="checkbox" ${setting.includeLink !== false ? "checked" : ""}> Show project link</label>
        <label class="link-field">Custom project link (optional)<input data-field="customLink" type="text" maxlength="500" placeholder="https://…" value="${escapeHtml(setting.customLink || "")}"></label>
        <label class="link-field">Website summary<input data-field="description" type="text" maxlength="500" placeholder="Use README summary" value="${escapeHtml(setting.description || "")}"></label>
        <label>Role<input data-field="role" type="text" maxlength="80" placeholder="e.g. Product design" value="${escapeHtml(setting.role || "")}"></label>
        <label>Difficulty<select data-field="difficulty"><option value="">Not set</option>${["Beginner","Intermediate","Advanced"].map(value=>`<option ${setting.difficulty===value?"selected":""}>${value}</option>`).join("")}</select></label>
        <label>Status<select data-field="status"><option value="">Not set</option>${["Live","In progress","Archived"].map(value=>`<option ${setting.status===value?"selected":""}>${value}</option>`).join("")}</select></label>
      </div>
      <div class="project-actions"><button class="secondary-button save-project" type="button">Save project</button><button class="secondary-button show-readme" type="button">Read README</button><button class="secondary-button make-video" type="button">Create README video</button></div>
      <pre class="readme-panel" hidden>${escapeHtml(repo.readme || "No README file was found.")}</pre>
    </article>`;
  }

  function renderProjects() {
    const query = $("#projectSearch").value.toLowerCase().trim();
    const visible = projects.filter((repo) => `${repo.full_name} ${repo.summary} ${repo.description}`.toLowerCase().includes(query));
    $("#projectCount").textContent = `${visible.length} of ${projects.length} repositories`;
    $("#projectList").innerHTML = visible.map(projectCard).join("") || '<div class="project-card">No matching repositories.</div>';
  }

  $("#projectSearch").addEventListener("input", renderProjects);
  $("#projectList").addEventListener("click", async (event) => {
    const card = event.target.closest(".project-card");
    const repo = projects.find((item) => item.full_name === card?.querySelector(".project-name")?.textContent.split(" · ")[0]);
    if (!card || !repo) return;
    if (event.target.closest(".preview-project")) {
      $("#previewTitle").textContent=repo.settings?.title||repo.name;
      $("#previewSummary").textContent=repo.settings?.description||repo.summary||repo.description||"No project summary is available.";
      $("#previewRepoLink").href=repo.html_url||`https://github.com/${repo.full_name}`;
      $("#projectPreview").showModal();
    }
    if (event.target.closest(".show-readme")) {
      const panel = card.querySelector(".readme-panel");
      panel.hidden = !panel.hidden;
    }
    if (event.target.closest(".save-project")) {
      const saveButton = event.target.closest(".save-project");
      const field = (name) => card.querySelector(`[data-field="${name}"]`);
      const settings = {
        fullName: repo.full_name,
        visible: field("visible").checked,
        featured: field("featured").checked,
        priority: field("priority").value,
        includeLink: field("includeLink").checked,
        customLink: field("customLink").value,
        description: field("description").value,
        role: field("role").value,
        difficulty: field("difficulty").value,
        status: field("status").value
      };
      saveButton.disabled = true;
      try {
        await request("/admin/projects", { method: "POST", body: JSON.stringify(settings) });
        showNotice("#dashboardNotice", `Saved ${repo.full_name}.`, false);
        recordActivity(`Saved settings for ${repo.full_name}`);
      } catch (error) { showNotice("#dashboardNotice", error.message); }
      finally { saveButton.disabled = false; }
    }
    if (event.target.closest(".make-video")) {
      if (!window.ProjectVideo) { showNotice("#dashboardNotice", "Video generation is not available in this browser."); return; }
      const dialog = $("#videoDialog");
      $("#videoTitle").textContent = repo.name;
      $("#downloadVideo").hidden = true;
      $("#videoNotice").textContent = "";
      window.ProjectVideo.preview($("#videoCanvas"), repo);
      dialog.showModal();
      $("#makeVideoButton").onclick = async () => {
        const button = $("#makeVideoButton");
        button.disabled = true;
        try {
          const blob = await window.ProjectVideo.create($("#videoCanvas"), repo);
          const link = $("#downloadVideo");
          if (link.href.startsWith("blob:")) URL.revokeObjectURL(link.href);
          link.href = URL.createObjectURL(blob);
          link.download = `${repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-overview.webm`;
          link.hidden = false;
          showNotice("#videoNotice", "Video draft created from the README. Preview and download it below.", false);
        } catch (error) { showNotice("#videoNotice", error.message); }
        finally { button.disabled = false; }
      };
    }
  });

  $("#selectAllProjects").addEventListener("change",event=>$("#projectList").querySelectorAll("[data-bulk-select]").forEach(input=>{input.checked=event.target.checked;}));
  async function bulkVisibility(visible){
    const selected=[...$("#projectList").querySelectorAll(".project-card")].filter(card=>card.querySelector("[data-bulk-select]")?.checked);
    if(!selected.length){showNotice("#dashboardNotice","Select at least one project first.");return;}
    for(const card of selected){
      const fullName=card.querySelector(".project-name")?.textContent.split(" · ")[0];
      const repo=projects.find(item=>item.full_name===fullName); if(!repo)continue;
      const field=name=>card.querySelector(`[data-field="${name}"]`);
      const settings={fullName,visible,featured:field("featured").checked,priority:field("priority").value,includeLink:field("includeLink").checked,customLink:field("customLink").value,description:field("description").value,role:field("role").value,difficulty:field("difficulty").value,status:field("status").value};
      await request("/admin/projects",{method:"POST",body:JSON.stringify(settings)});
      recordActivity(`${visible?"Published":"Hid"} ${fullName}`);
    }
    showNotice("#dashboardNotice",`${selected.length} project(s) ${visible?"published":"hidden"}.`,false);
    await loadProjects();
  }
  $("#bulkPublish").addEventListener("click",()=>bulkVisibility(true).catch(error=>showNotice("#dashboardNotice",error.message)));
  $("#bulkHide").addEventListener("click",()=>bulkVisibility(false).catch(error=>showNotice("#dashboardNotice",error.message)));

  $("#syncButton").addEventListener("click", async () => {
    const button = $("#syncButton");
    button.disabled = true;
    $("#syncStatus").textContent = "Syncing all owned repositories and reading their README files…";
    try {
      const result = await request("/admin/sync", { method: "POST", body: "{}" });
      showNotice("#dashboardNotice", `Synced ${result.count} repositories.`, false);
      await loadProjects();
    } catch (error) { $("#syncStatus").textContent = error.message; }
    finally { button.disabled = false; }
  });

  $("#logoutButton").addEventListener("click", async () => {
    try { await request("/admin/logout", { method: "POST", body: "{}" }); }
    catch { /* Expired sessions are removed locally as well. */ }
    sessionStorage.removeItem(tokenKey);
    dashboard.hidden = true;
    loginPanel.hidden = false;
  });

  checkSession();
})();
