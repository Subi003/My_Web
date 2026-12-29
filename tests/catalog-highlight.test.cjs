const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

function highlight(text, query) {
  const fragment = { children: [], append(node) { this.children.push(node); } };
  const document = {
    createDocumentFragment: () => fragment,
    createTextNode: textContent => ({ tag: "#text", textContent }),
    createElement: tag => ({ tag, textContent: "" })
  };
  const element = { textContent: text, replaceChildren(node) { this.result = node; } };
  const { load } = fixture({ document });
  load("project-highlight.js").highlightProjectText(element, query);
  return element.result?.children || [];
}

test("highlighting treats punctuation literally and preserves original case", () => {
  const nodes = highlight("C++ and c++", "c++");
  assert.deepEqual(nodes.filter(node => node.tag === "mark").map(node => node.textContent), ["C++", "c++"]);
  assert.equal(nodes.map(node => node.textContent).join(""), "C++ and c++");
});

test("highlighting preserves Unicode text and ignores empty queries", () => {
  const nodes = highlight("İstanbul café CAFÉ", "café");
  assert.equal(nodes.map(node => node.textContent).join(""), "İstanbul café CAFÉ");
  assert.deepEqual(nodes.filter(node => node.tag === "mark").map(node => node.textContent), ["café", "CAFÉ"]);
  assert.equal(highlight("Example", " ").length, 0);
});
