const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("display preferences validate values and reset", () => {
  const { load } = fixture();
  const prefs = load("project-preferences.js").catalogDisplayPreferences;
  assert.equal(prefs.load().sort, "featured");
  prefs.save({ sort: "name", size: 12 });
  assert.equal(prefs.load().sort, "name");
  assert.equal(prefs.load().size, 12);
  prefs.save({ sort: "unknown", size: -1 });
  assert.equal(prefs.load().sort, "featured");
  assert.equal(prefs.load().size, 6);
  prefs.reset();
  assert.equal(prefs.load().size, 6);
});
