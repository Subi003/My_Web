const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

test("case study glossary links point to existing terms", () => {
  const caseStudy = read("project-case-study.html");
  const glossary = read("glossary.html");
  const anchors = [...caseStudy.matchAll(/href="glossary\.html#([^"]+)"/g)].map(match => match[1]);
  assert.ok(anchors.length > 0, "case study includes glossary links");
  anchors.forEach(anchor => assert.ok(glossary.includes('id="' + anchor + '"'), anchor + " exists"));
});

test("glossary index links point to existing terms", () => {
  const glossary = read("glossary.html");
  const anchors = [...glossary.matchAll(/href="#(term-[^"]+)"/g)].map(match => match[1]);
  assert.ok(anchors.length > 0);
  anchors.forEach(anchor => assert.ok(glossary.includes('id="' + anchor + '"'), anchor + " exists"));
});
