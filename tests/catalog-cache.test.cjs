const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("catalog cache round-trips projects and timestamp", () => {
  const { context, load } = fixture();
  const cache = load("project-cache.js").projectCatalogCache;
  const projects = [{ name: "Report" }];
  cache.write(context.sessionStorage, projects, 1700000000000);
  const saved = cache.read(context.sessionStorage);
  assert.deepEqual(JSON.parse(JSON.stringify(saved.projects)), projects);
  assert.equal(saved.updatedAt, 1700000000000);
  assert.match(cache.label(saved.updatedAt), /^Updated /);
});

test("catalog cache handles missing or unavailable storage", () => {
  const cache = fixture().load("project-cache.js").projectCatalogCache;
  const unavailable = { getItem() { throw new Error("Unavailable"); }, setItem() { throw new Error("Unavailable"); } };
  assert.equal(cache.read(unavailable).projects, null);
  assert.equal(cache.write(unavailable, [], 123), 123);
  assert.equal(cache.label(0), "");
});

test("legacy cache entries work without a timestamp", () => {
  const { context, load } = fixture();
  context.sessionStorage.setItem("portfolio-projects", '[{"name":"Legacy"}]');
  const cache = load("project-cache.js").projectCatalogCache;
  const saved = cache.read(context.sessionStorage);
  assert.equal(saved.projects[0].name, "Legacy");
  assert.equal(saved.updatedAt, 0);
  assert.equal(cache.label(saved.updatedAt), "");
});

test("malformed cache entries are ignored", () => {
  const { context, load } = fixture();
  context.sessionStorage.setItem("portfolio-projects", "{broken");
  assert.equal(load("project-cache.js").projectCatalogCache.read(context.sessionStorage).projects, null);
});
