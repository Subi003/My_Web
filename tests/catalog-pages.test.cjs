const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("pagination reports the current range and supports page selection", () => {
  const { load } = fixture();
  const render = load("project-pages.js").renderProjectPages;
  const nav = new Element("nav");
  const changes = [];
  render(nav, 1, 3, 14, 6, page => changes.push(page));
  const [previous, label, next, range] = nav.children;
  assert.match(range.textContent, /7–12 of 14/);
  previous.fire("click");
  next.fire("click");
  label.children[0].value = "2";
  label.children[0].fire("change");
  assert.deepEqual(changes, [0, 2, 2]);
});

test("single-page navigation is empty", () => {
  const { load } = fixture();
  const nav = new Element("nav");
  load("project-pages.js").renderProjectPages(nav, 0, 1, 3, 6, () => {});
  assert.equal(nav.children.length, 0);
});
