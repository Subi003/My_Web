const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("comparison tray supports removal and requires two projects", () => {
  const { load } = fixture();
  const render = load("project-selection.js").renderComparisonSelection;
  const bar = new Element("div");
  let removed, cleared = false, compared = false;
  render(bar, [{ name: "One" }, { name: "Two" }], name => { removed = name; }, () => { cleared = true; }, () => { compared = true; });
  const [, list, compare, clear] = bar.children;
  list.children[0].children[0].click();
  compare.click();
  clear.click();
  assert.equal(removed, "One");
  assert.equal(compared, true);
  assert.equal(cleared, true);
  render(bar, [{ name: "One" }], () => {}, () => {}, () => {});
  assert.equal(bar.children[2].disabled, true);
  render(bar, [], () => {}, () => {}, () => {});
  assert.equal(bar.children.length, 0);
});
