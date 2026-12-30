const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

test("comparison Markdown contains headers and project fields", () => {
  const { load } = fixture();
  const format = load("project-comparison-format.js").projectComparisonFormat;
  const text = format.markdown([{ name: "Report", language: "JavaScript", topics: ["UI"], status: "Live" }]);
  assert.match(text, /\| Project \| Description \| Language \| Topics \| Status \|/);
  assert.match(text, /\| Report \| Not listed \| JavaScript \| UI \| Live \|/);
});

test("comparison Markdown keeps pipes and line breaks inside cells", () => {
  const { load } = fixture();
  const text = load("project-comparison-format.js").projectComparisonFormat.markdown([
    { name: "A|B", description: "First\nSecond" }
  ]);
  assert.ok(text.includes("A\\|B"));
  assert.ok(text.includes("First Second"));
});

test("comparison Markdown escapes backslashes in cells", () => {
  const format = fixture().load("project-comparison-format.js").projectComparisonFormat;
  const text = format.markdown([{ name: "A\\B", description: "Line one\r\nLine two" }]);
  assert.ok(text.includes("A\\\\B"));
  assert.ok(text.includes("Line one Line two"));
});
