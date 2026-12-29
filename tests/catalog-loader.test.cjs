const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("catalog loader returns project arrays", async () => {
  const loadCatalog = fixture().load("project-catalog-loader.js").loadProjectCatalog;
  const projects = [{ name: "Report" }];
  const result = await loadCatalog(async (url, options) => {
    assert.equal(url, "/api/public/projects");
    assert.equal(options.cache, "no-store");
    return { ok: true, json: async () => ({ projects }) };
  }, "/api/public/projects");
  assert.equal(result, projects);
});

test("catalog loader rejects failed and malformed responses", async () => {
  const loadCatalog = fixture().load("project-catalog-loader.js").loadProjectCatalog;
  await assert.rejects(loadCatalog(async () => ({ ok: false }), "/projects"), /unavailable/);
  await assert.rejects(loadCatalog(async () => ({ ok: true, json: async () => ({ projects: null }) }), "/projects"), /invalid format/);
});
