import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("print stylesheet begins with a real CSS at-rule, not a literal newline escape", () => {
  assert.equal(html.includes("\\n@media print"), false);
  assert.match(html, /@media print\\{\\:root/);
});

test("internal reorder drops do not bubble into the import drop handler", () => {
  assert.match(html, /if\\(!dragged\\)return;e\\.preventDefault\\(\\);e\\.stopPropagation\\(\\);/);
  assert.match(html, /if\\(e\\.target\\.closest\\('#sheet'\\)&&!e\\.dataTransfer\\.files\\.length\\)return/);
});

test("2024 statblocks include the editable Saving Throws row", () => {
  assert.match(html, /Object\\.keys\\(FIELDS\\)\\.slice\\(3\\)\\.map\\(row\\)/);
  assert.doesNotMatch(html, /Object\\.keys\\(FIELDS\\)\\.slice\\(v24\\?4:3\\)/);
});

test("Library persistence is not performed by the per-keystroke save function", () => {
  const save = html.match(/const save=\\(\\)=>\\{([^}]+)\\}/)?.[1] || "";
  assert.doesNotMatch(save, /store\\(/);
  assert.match(html, /const store=list=>[\\s\\S]{0,500}const signature=v=>JSON\\.stringify/);
});

test("pasting outside an editable field no longer imports over the open creature", () => {
  assert.match(html, /addEventListener\\('paste',e=>\\{if\\(e\\.target\\.isContentEditable\\|\\|e\\.target\\.closest\\('textarea,input,\\[contenteditable=true\\]'\\)\\)return;/);
  assert.doesNotMatch(html, /if\\(t&&load\\(t\\)\\)/);
});
