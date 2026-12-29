const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("active filter chips invoke removal and hide when empty", () => {
  const { load } = fixture();
  const container = new Element("div");
  const render = load("project-active-filters.js").createActiveFilters(container);
  let removed = false;
  render([{ label: "Language: Python", remove: () => { removed = true; } }]);
  const region = container.next;
  assert.equal(region.hidden, false);
  assert.equal(region.children[0].attributes["aria-label"], "Remove Language: Python filter");
  region.children[0].click();
  assert.equal(removed, true);
  render([]);
  assert.equal(region.hidden, true);
});
