const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, Element } = require("./catalog-fixture.cjs");

test("catalog export includes listed details and skips empty catalogs", async () => {
  let blob, link;
  const { context, load } = fixture({
    URL: { createObjectURL: value => { blob = value; return "blob:example"; }, revokeObjectURL: () => {} }
  });
  context.document.createElement = tag => { link = new Element(tag); return link; };
  const download = load("project-export.js").downloadProjectCatalog;
  download([]);
  assert.equal(blob, undefined);
  download([{ name: "Report", language: "JavaScript", topics: ["UI"], status: "Live", link: "https://example.com" }]);
  assert.equal(link.download, "project-catalog.txt");
  const text = await blob.text();
  assert.match(text, /Language: JavaScript/);
  assert.match(text, /Topics: UI/);
  assert.match(text, /Status: Live/);
});

test("JSON catalog export includes only the listed fields", async () => {
  let blob, link;
  const { context, load } = fixture({
    URL: { createObjectURL: value => { blob = value; return "blob:example"; }, revokeObjectURL: () => {} }
  });
  context.document.createElement = tag => { link = new Element(tag); return link; };
  load("project-export.js").downloadProjectCatalog([{ name: "Report", extra: "omitted", topics: ["UI"] }], "json");
  assert.equal(link.download, "project-catalog.json");
  assert.deepEqual(JSON.parse(await blob.text()), [
    { name: "Report", description: "", language: "", topics: ["UI"], status: "", link: "" }
  ]);
});

test("Markdown catalog export uses the comparison table formatter", async () => {
  let blob, link;
  const { context, load } = fixture({
    URL: { createObjectURL: value => { blob = value; return "blob:example"; }, revokeObjectURL: () => {} }
  });
  context.document.createElement = tag => { link = new Element(tag); return link; };
  load("project-comparison-format.js");
  load("project-export.js").downloadProjectCatalog([{ name: "Report", language: "JavaScript" }], "md");
  assert.equal(link.download, "project-catalog.md");
  assert.match(await blob.text(), /\| Report \|/);
});

test("CSV catalog export quotes commas, quotes and line breaks", async () => {
  let blob, link;
  const { context, load } = fixture({
    URL: { createObjectURL: value => { blob = value; return "blob:example"; }, revokeObjectURL: () => {} }
  });
  context.document.createElement = tag => { link = new Element(tag); return link; };
  load("project-export.js").downloadProjectCatalog([
    { name: "A, B", description: 'First "quoted"\nSecond', topics: ["UI", "Data"] }
  ], "csv");
  assert.equal(link.download, "project-catalog.csv");
  const text = await blob.text();
  assert.ok(text.includes('"A, B","First ""quoted""\nSecond"'));
  assert.ok(text.includes('"UI, Data"'));
});

test("shared CSV formatter supports comparison rows", () => {
  const csv = fixture().load("project-export.js").projectCatalogCsv;
  const text = csv([{ name: "A, B", description: 'A "quote"', topics: ["UI"] }]);
  assert.match(text, /"Name","Description","Language","Topics","Status","Link"/);
  assert.ok(text.includes('"A, B","A ""quote"""'));
});
