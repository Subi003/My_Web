const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("catalog sorts names in either direction without changing input", () => {
  const sort = fixture().load("project-sort.js").sortCatalogProjects;
  const projects = [{ name: "Beta" }, { name: "Alpha" }];
  assert.deepEqual(Array.from(sort(projects, "name"), p => p.name), ["Alpha", "Beta"]);
  assert.deepEqual(Array.from(sort(projects, "name-desc"), p => p.name), ["Beta", "Alpha"]);
  assert.equal(projects[0].name, "Beta");
});

test("date sorting places missing dates last in both directions", () => {
  const sort = fixture().load("project-sort.js").sortCatalogProjects;
  const projects = [{ name: "Unknown" }, { name: "Old", updatedAt: "2024-01-01" }, { name: "New", updatedAt: "2025-01-01" }];
  assert.deepEqual(Array.from(sort(projects, "updated"), p => p.name), ["New", "Old", "Unknown"]);
  assert.deepEqual(Array.from(sort(projects, "oldest"), p => p.name), ["Old", "New", "Unknown"]);
});

test("language and status sorting group listed values before missing values", () => {
  const sort = fixture().load("project-sort.js").sortCatalogProjects;
  const projects = [
    { name: "Unknown" },
    { name: "Zeta", language: "Python", status: "Live" },
    { name: "Alpha", language: "Python", status: "Live" },
    { name: "Beta", language: "JavaScript", status: "Archived" }
  ];
  for (const order of ["language", "status"]) {
    assert.deepEqual(Array.from(sort(projects, order), p => p.name), ["Beta", "Alpha", "Zeta", "Unknown"]);
  }
});
