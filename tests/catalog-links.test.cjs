const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("shared filter links retain selections and omit project and comparison parameters", async () => {
  let copied;
  const { load } = fixture({
    location: { href: "https://example.com/index.html?project=One&compare=Two" },
    navigator: { clipboard: { writeText: async text => { copied = text; } } }
  });
  const links = load("project-filter-links.js").catalogFilterLinks;
  const state = { search: "report", language: "JavaScript", topic: "UI", status: "Live" };
  const result = await links.share(state);
  assert.equal(result.copied, true);
  const url = new URL(copied);
  assert.equal(url.searchParams.has("project"), false);
  assert.equal(url.searchParams.has("compare"), false);
  assert.deepEqual(JSON.parse(url.searchParams.get("filters")), state);
  const reader = fixture({ location: { href: copied } }).load("project-filter-links.js").catalogFilterLinks;
  assert.equal(reader.read().topic, "UI");
});

test("clipboard failure returns a usable link", async () => {
  const { load } = fixture({ navigator: {} });
  const result = await load("project-filter-links.js").catalogFilterLinks.share({ search: "test" });
  assert.equal(result.copied, false);
  assert.equal(new URL(result.url).searchParams.has("filters"), true);
});

test("malformed shared filters fall back to an empty state", () => {
  const url = new URL("https://example.com/index.html");
  url.searchParams.set("filters", "{broken");
  const links = fixture({ location: { href: url.href } }).load("project-filter-links.js").catalogFilterLinks;
  assert.equal(Object.keys(links.read()).length, 0);
});

test("shared links preserve special characters in search values", async () => {
  const links = fixture().load("project-filter-links.js").catalogFilterLinks;
  const result = await links.share({ search: "C++ & UI / UX" });
  assert.equal(JSON.parse(new URL(result.url).searchParams.get("filters")).search, "C++ & UI / UX");
});
