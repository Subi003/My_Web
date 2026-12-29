const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.attributes = {}; this.value = ""; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this.attributes[key] = value; }
  addEventListener(type, callback) { this.listeners[type] = callback; }
  fire(type, event = {}) { this.listeners[type]?.({ target: this, ...event }); }
  click() { this.fire("click"); }
  focus() { this.focused = true; }
  after(element) { this.next = element; }
  querySelector(tag) { return this.children.find(child => child.tag === tag) || null; }
}

function fixture(extra = {}) {
  const storage = new Map();
  const context = {
    window: {},
    document: { createElement: tag => new Element(tag) },
    Blob,
    setTimeout: callback => { callback(); },
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    location: { href: "https://example.com/index.html" },
    navigator: { clipboard: { writeText: async () => {} } },
    URL,
    ...extra
  };
  vm.createContext(context);
  const load = name => {
    const file = path.join(__dirname, "..", name);
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
    return context.window;
  };
  return { context, load, Element };
}

module.exports = { fixture, Element };
