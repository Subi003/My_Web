const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("filtered empty state offers a reset", () => {
  const { load } = fixture();
  const grid = new Element("section");
  let resets = 0;
  load("project-empty-state.js").renderCatalogEmpty(grid, true, () => resets++);
  const box = grid.children[0];
  assert.match(box.children[0].textContent, /No projects match/);
  box.children[1].click();
  assert.equal(resets, 1);
});

test("an empty catalog does not offer an irrelevant reset", () => {
  const { load } = fixture();
  const grid = new Element("section");
  load("project-empty-state.js").renderCatalogEmpty(grid, false, () => {});
  assert.equal(grid.children[0].children.length, 1);
  assert.match(grid.children[0].children[0].textContent, /No visible projects/);
});
