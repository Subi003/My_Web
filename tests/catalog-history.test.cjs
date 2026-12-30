const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("search history saves on Enter, deduplicates and clears", () => {
  const { context, load } = fixture();
  const input = new Element("input"), container = new Element("div");
  load("project-search-history.js").attachCatalogSearchHistory(input, container);
  const [list, clear] = container.children;
  for (const value of ["Report", "report", "UI"]) {
    input.value = value;
    input.fire("keydown", { key: "Enter" });
  }
  assert.deepEqual(list.children.map(option => option.value), ["UI", "report"]);
  assert.equal(JSON.parse(context.sessionStorage.getItem("portfolio-recent-searches")).length, 2);
  clear.click();
  assert.equal(list.children.length, 0);
  assert.equal(clear.hidden, true);
});

test("search history keeps only the five most recent nonempty entries", () => {
  const { context, load } = fixture();
  const input = new Element("input"), container = new Element("div");
  load("project-search-history.js").attachCatalogSearchHistory(input, container);
  for (const value of ["one", "two", "three", "four", "five", "six", " "]) {
    input.value = value;
    input.fire("keydown", { key: "Enter" });
  }
  assert.deepEqual(JSON.parse(context.sessionStorage.getItem("portfolio-recent-searches")), ["six", "five", "four", "three", "two"]);
});
