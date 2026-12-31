import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("print stylesheet is not preceded by a literal newline escape", () => {
  assert.equal(html.includes("\\n@media print"), false);
  assert.ok(html.includes("@media print{:root"));
});

test("internal reorder drops do not reach the import drop handler", () => {
  assert.ok(html.includes("e.stopPropagation()"));
  assert.ok(html.includes("if(e.target.closest('#sheet')&&!e.dataTransfer.files.length)return"));
});

test("2024 statblocks include the editable Saving Throws row", () => {
  assert.ok(html.includes("Object.keys(FIELDS).slice(3).filter(p=>!(v24&&p==='initiative')).map(row)"));
  assert.equal(html.includes("Object.keys(FIELDS).slice(v24?4:3)"), false);
});

test("Library persistence is not performed by the per-keystroke save function", () => {
  const start = html.indexOf("const save=()=>{");
  const end = html.indexOf("};", start);
  const save = html.slice(start, end);
  assert.equal(save.includes("store("), false);
  assert.ok(html.includes("const signature=v=>JSON.stringify"));
});

test("pasting outside an editable field no longer imports over the open creature", () => {
  assert.ok(html.includes("if(e.target.isContentEditable||e.target.closest('[contenteditable=true]'))return"));
  assert.ok(html.includes("e.clipboardData?.getData('text/plain')"));
  assert.ok(html.includes("if(load(text))"));
  assert.ok(html.includes("if(e.target.closest('input,select,button,a'))return"));
});

test("paste text is available from the toolbar and opens the existing paste dialog", () => {
  assert.ok(html.includes('<button id="pasteOpen">Paste text</button>'));
  assert.ok(html.includes("$('pasteOpen').onclick=()=>{$('paste').showModal()"));
});

test("legendary action intro is editable and receives a standard default", () => {
  assert.ok(html.includes("E('legendaryIntro',c.legendaryIntro)"));
  assert.ok(html.includes("can take 3 legendary actions"));
  assert.ok(html.includes("next.legendary.length&&!has(next.legendaryIntro)"));
});
