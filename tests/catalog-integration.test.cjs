const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

test("catalog dependencies load before the catalog", () => {
  const html = read("index.html");
  const catalog = html.indexOf('src="project-catalog.js"');
  assert.ok(catalog >= 0, "catalog script is present");
  for (const name of ["project-cache.js", "project-catalog-loader.js", "project-filter-links.js", "project-active-filters.js", "project-status-filter.js"]) {
    const position = html.indexOf('src="' + name + '"');
    assert.ok(position >= 0 && position < catalog, name + " must load before catalog");
  }
});

test("comparison formatter loads before comparison controls", () => {
  const html = read("index.html");
  const formatter = html.indexOf('src="project-comparison-format.js"');
  const controls = html.indexOf('src="project-comparison.js"');
  assert.ok(formatter >= 0 && controls > formatter);
});
