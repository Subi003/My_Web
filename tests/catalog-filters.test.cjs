const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture } = require("./catalog-fixture.cjs");

const projects = [
  { name: "One", language: "JavaScript", topics: ["UI"], status: "Live" },
  { name: "Two", language: "Python", topics: ["Data"], archived: true }
];

for (const [file, factory, selection, match] of [
  ["project-language-filter.js", "createLanguageFilter", "JavaScript", "One"],
  ["project-topic-filter.js", "createTopicFilter", "Data", "Two"],
  ["project-status-filter.js", "createStatusFilter", "Archived", "Two"]
]) {
  test(factory + " restores, filters, changes and resets", () => {
    const { load } = fixture();
    let changes = 0;
    const filter = load(file)[factory](() => changes++);
    filter.set(selection);
    filter.update(projects);
    assert.equal(filter.element.value, selection);
    assert.deepEqual(projects.filter(filter.matches).map(p => p.name), [match]);
    filter.element.value = "";
    filter.element.fire("change");
    assert.equal(changes, 1);
    assert.equal(projects.filter(filter.matches).length, 2);
    filter.set("unknown");
    filter.update(projects);
    assert.equal(filter.element.value, "");
    filter.reset();
    assert.equal(projects.filter(filter.matches).length, 2);
  });
}
