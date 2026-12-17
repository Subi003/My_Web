const CATALOG_KEY = "repository-catalog-v1";
const SETTINGS_KEY = "project-settings-v1";
const SESSION_TTL = 60 * 60 * 8;
const PASSWORD_ITERATIONS = 100000;
const INITIAL_PASSWORD = "admin";

function json(data, status = 200, extraHeaders = {}) {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer"
  });
  new Headers(extraHeaders).forEach((value, name) => headers.set(name, value));
  return new Response(JSON.stringify(data), { status, headers });
}

function originAllowed(request, env) {
  const origin = request.headers.get("Origin");
  return !origin || origin === env.ALLOWED_ORIGIN || origin === "http://localhost:8000" || origin === "http://127.0.0.1:8000";
}

function cors(request, env) {
  const origin = request.headers.get("Origin");
  const headers = new Headers({ "Vary": "Origin" });
  if (origin && originAllowed(request, env)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    headers.set("Access-Control-Max-Age", "600");
  }
  return headers;
}

async function digest(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function issueSession(env, username) {
  const id = crypto.randomUUID();
  const signature = await sign(id, env.SESSION_SECRET);
  await env.PORTFOLIO_KV.put(`session:${id}`, JSON.stringify({ username, createdAt: Date.now() }), { expirationTtl: SESSION_TTL });
  return `${id}.${signature}`;
}

async function session(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+([^.]+)\.([A-Za-z0-9_=-]+)$/i);
  if (!match || !env.SESSION_SECRET) return null;
  const [, id, signature] = match;
  if (await sign(id, env.SESSION_SECRET) !== signature) return null;
  const record = await env.PORTFOLIO_KV.get(`session:${id}`, "json");
  return record ? { ...record, id } : null;
}

async function passwordRecord(env) {
  const saved = await env.PORTFOLIO_KV.get("admin-password-v1", "json");
  if (saved) return saved;
  return { username: env.ADMIN_USERNAME || "admin", password: INITIAL_PASSWORD, mustChange: true, initial: true };
}

async function passwordMatches(password, record) {
  if (record.initial) return password === record.password;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: Uint8Array.from(atob(record.salt), (c) => c.charCodeAt(0)), iterations: Math.min(Number(record.iterations) || PASSWORD_ITERATIONS, PASSWORD_ITERATIONS), hash: "SHA-256" }, key, 256);
  const actual = [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return actual === record.hash;
}

async function hashPassword(password, username) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations: PASSWORD_ITERATIONS, hash: "SHA-256" }, key, 256);
  return {
    username,
    iterations: PASSWORD_ITERATIONS,
    salt: btoa(String.fromCharCode(...saltBytes)),
    hash: [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join(""),
    mustChange: false
  };
}

async function github(path, env, options = {}) {
  if (!env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is not configured on the Worker.");
  return fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Subi003-Portfolio",
      ...(options.headers || {})
    }
  });
}

function decodeReadme(content) {
  const binary = atob(content.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0))).slice(0, 18000);
}

function readmeSummary(markdown, fallback) {
  const paragraphs = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]\(([^)]+)\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .split(/\n\s*\n/)
    .map((part) => part.replace(/[`*_>#]/g, "").replace(/\s+/g, " ").trim())
    .filter((part) => part.length > 45);
  return (paragraphs.find((part) => !/^contributors?\b/i.test(part)) || fallback || "Project details are in the repository README.").slice(0, 260);
}

async function loadReadme(repo, env, previous) {
  const cacheKey = `readme:${repo.full_name.toLowerCase()}`;
  const old = await env.PORTFOLIO_KV.get(cacheKey, "json");
  if (old && old.pushed_at === repo.pushed_at) return old;
  const response = await github(`/repos/${repo.full_name}/readme`, env);
  if (response.status === 404) return { pushed_at: repo.pushed_at, text: "", summary: repo.description || "" };
  if (!response.ok) throw new Error(`Could not read ${repo.full_name} README (${response.status}).`);
  const data = await response.json();
  const text = data.encoding === "base64" ? decodeReadme(data.content) : "";
  const value = { pushed_at: repo.pushed_at, text, summary: readmeSummary(text, repo.description) };
  await env.PORTFOLIO_KV.put(cacheKey, JSON.stringify(value));
  return value;
}

async function allOwnedRepos(env) {
  const repos = [];
  for (let page = 1; page <= 10; page += 1) {
    const response = await github(`/user/repos?affiliation=owner&visibility=all&sort=updated&per_page=100&page=${page}`, env);
    if (!response.ok) throw new Error(`GitHub repository sync failed (${response.status}).`);
    const batch = await response.json();
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos;
}

async function syncCatalog(env) {
  const repos = await allOwnedRepos(env);
  const oldCatalog = await env.PORTFOLIO_KV.get(CATALOG_KEY, "json") || [];
  const oldByName = new Map(oldCatalog.map((repo) => [repo.full_name.toLowerCase(), repo]));
  const settings = await env.PORTFOLIO_KV.get(SETTINGS_KEY, "json") || {};
  const catalog = [];
  for (const repo of repos) {
    const old = oldByName.get(repo.full_name.toLowerCase());
    let readme = { text: "", summary: repo.description || "" };
    try { readme = await loadReadme(repo, env, old); } catch (error) { readme = old ? { text: old.readme || "", summary: old.summary || repo.description || "" } : readme; }
    const previousSetting = settings[repo.full_name.toLowerCase()];
    if (!previousSetting) {
      settings[repo.full_name.toLowerCase()] = {
        visible: repo.private ? false : true,
        featured: false,
        priority: 0,
        includeLink: true,
        customLink: ""
      };
    }
    catalog.push({
      id: repo.full_name,
      full_name: repo.full_name,
      name: repo.name,
      owner: repo.owner.login,
      description: repo.description || "",
      summary: readme.summary || repo.description || "",
      html_url: repo.html_url,
      homepage: repo.homepage || "",
      language: repo.language || "",
      topics: repo.topics || [],
      private: Boolean(repo.private),
      visibility: repo.visibility,
      archived: Boolean(repo.archived),
      pushed_at: repo.pushed_at,
      default_branch: repo.default_branch
    });
  }
  await Promise.all([
    env.PORTFOLIO_KV.put(CATALOG_KEY, JSON.stringify(catalog)),
    env.PORTFOLIO_KV.put(SETTINGS_KEY, JSON.stringify(settings))
  ]);
  await env.PORTFOLIO_KV.put("catalog-synced-at", new Date().toISOString());
  return catalog;
}

async function catalog(env) {
  return await env.PORTFOLIO_KV.get(CATALOG_KEY, "json") || syncCatalog(env);
}

function safeHttps(value, fallback = "") {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : fallback;
  } catch { return fallback; }
}

function publicProject(repo, settings) {
  const setting = settings[repo.full_name.toLowerCase()] || {};
  if (!setting.visible || repo.archived) return null;
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    description: setting.description || repo.summary || repo.description || "",
    language: repo.language,
    topics: repo.topics,
    role: setting.role || "",
    difficulty: setting.difficulty || "",
    status: setting.status || "",
    featured: Boolean(setting.featured),
    priority: Number(setting.priority) || 0,
    link: setting.includeLink === false ? "" : safeHttps(setting.customLink || repo.homepage, repo.html_url)
  };
}

async function requireAdmin(request, env) {
  const active = await session(request, env);
  if (!active) return { error: json({ error: "Sign in to continue." }, 401) };
  const password = await passwordRecord(env);
  return { active, mustChange: Boolean(password.mustChange) };
}

async function api(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request, env) });
  if (!originAllowed(request, env)) return json({ error: "Origin not allowed." }, 403);

  if (path === "/public/projects" && request.method === "GET") {
    try {
      const [repos, settings] = await Promise.all([catalog(env), env.PORTFOLIO_KV.get(SETTINGS_KEY, "json")]);
      const projects = repos.map((repo) => publicProject(repo, settings || {})).filter(Boolean)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || b.priority - a.priority || a.name.localeCompare(b.name));
      return json({ projects, syncedAt: await env.PORTFOLIO_KV.get("catalog-synced-at") }, 200, cors(request, env));
    } catch (error) { return json({ error: error.message }, 503, cors(request, env)); }
  }

  if (path === "/admin/login" && request.method === "POST") {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const rateKey = `login-attempts:${ip}`;
    const attempts = Number(await env.PORTFOLIO_KV.get(rateKey)) || 0;
    if (attempts >= 10) return json({ error: "Too many login attempts. Try again in 15 minutes." }, 429, cors(request, env));
    const body = await request.json().catch(() => ({}));
    const record = await passwordRecord(env);
    const username = record.username || env.ADMIN_USERNAME || "admin";
    const password = String(body.password || "");
    const userOk = String(body.username || "") === username;
    const passOk = await passwordMatches(password, record);
    if (!userOk || !passOk) {
      await env.PORTFOLIO_KV.put(rateKey, String(attempts + 1), { expirationTtl: 900 });
      return json({ error: "Username or password is incorrect." }, 401, cors(request, env));
    }
    await env.PORTFOLIO_KV.delete(rateKey);
    return json({ ok: true, username, mustChangePassword: Boolean(record.mustChange), token: await issueSession(env, username) }, 200, cors(request, env));
  }

  if (path === "/admin/logout" && request.method === "POST") {
    const active = await session(request, env);
    if (active) await env.PORTFOLIO_KV.delete(`session:${active.id}`);
    return json({ ok: true }, 200, cors(request, env));
  }

  const admin = await requireAdmin(request, env);
  if (admin.error) return new Response(admin.error.body, { status: 401, headers: { ...Object.fromEntries(cors(request, env)), "content-type": "application/json" } });
  if (path === "/admin/session" && request.method === "GET") return json({ ok: true, username: admin.active.username, mustChangePassword: admin.mustChange }, 200, cors(request, env));
  if (admin.mustChange && path !== "/admin/password" && path !== "/admin/session") return json({ error: "Change the default password before using the admin panel.", mustChangePassword: true }, 403, cors(request, env));

  if (path === "/admin/password" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const current = await passwordRecord(env);
    if (!(await passwordMatches(String(body.currentPassword || ""), current))) return json({ error: "Current password is incorrect." }, 401, cors(request, env));
    const next = String(body.newPassword || "");
    if (next.length < 12) return json({ error: "Use at least 12 characters for the new password." }, 400, cors(request, env));
    await env.PORTFOLIO_KV.put("admin-password-v1", JSON.stringify(await hashPassword(next, current.username)));
    return json({ ok: true }, 200, cors(request, env));
  }

  if (path === "/admin/projects" && request.method === "GET") {
    try {
      const repos = await catalog(env);
      const settings = await env.PORTFOLIO_KV.get(SETTINGS_KEY, "json") || {};
      const projects = await Promise.all(repos.map(async (repo) => {
        const readme = await env.PORTFOLIO_KV.get(`readme:${repo.full_name.toLowerCase()}`, "json");
        return { ...repo, readme: readme?.text || "", settings: settings[repo.full_name.toLowerCase()] || {} };
      }));
      return json({ projects, syncedAt: await env.PORTFOLIO_KV.get("catalog-synced-at") }, 200, cors(request, env));
    } catch (error) { return json({ error: error.message }, 503, cors(request, env)); }
  }

  if (path === "/admin/sync" && request.method === "POST") {
    try {
      const repos = await syncCatalog(env);
      return json({ ok: true, count: repos.length, syncedAt: await env.PORTFOLIO_KV.get("catalog-synced-at") }, 200, cors(request, env));
    } catch (error) { return json({ error: error.message }, 502, cors(request, env)); }
  }

  if (path === "/admin/projects" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const fullName = String(body.fullName || "").toLowerCase();
    const repos = await catalog(env);
    if (!repos.some((repo) => repo.full_name.toLowerCase() === fullName)) return json({ error: "Repository not found in the owner catalog." }, 404, cors(request, env));
    const settings = await env.PORTFOLIO_KV.get(SETTINGS_KEY, "json") || {};
    const old = settings[fullName] || {};
    settings[fullName] = {
      visible: Boolean(body.visible),
      featured: Boolean(body.featured),
      priority: Math.max(-100, Math.min(100, Number(body.priority) || 0)),
      includeLink: Boolean(body.includeLink),
      customLink: /^https:\/\//.test(String(body.customLink || "")) ? String(body.customLink).slice(0, 500) : "",
      description: String(body.description || old.description || "").slice(0, 500),
      role: String(body.role || "").slice(0, 80),
      difficulty: ["Beginner", "Intermediate", "Advanced"].includes(body.difficulty) ? body.difficulty : "",
      status: ["Live", "In progress", "Archived"].includes(body.status) ? body.status : ""
    };
    await env.PORTFOLIO_KV.put(SETTINGS_KEY, JSON.stringify(settings));
    return json({ ok: true, settings: settings[fullName] }, 200, cors(request, env));
  }

  return json({ error: "Not found." }, 404, cors(request, env));
}

export default {
  async fetch(request, env) {
    if (!env.PORTFOLIO_KV) return json({ error: "Create and bind the PORTFOLIO_KV namespace first." }, 503);
    if (!env.SESSION_SECRET) return json({ error: "Configure SESSION_SECRET on the Worker before using admin." }, 503);
    return api(request, env);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(syncCatalog(env));
  }
};

