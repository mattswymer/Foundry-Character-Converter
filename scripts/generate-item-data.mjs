import { writeFile } from "node:fs/promises";
import { parse } from "yaml";

const branch = "6.1.x";
const api = "https://api.github.com/repos/foundryvtt/dnd5e";
const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function getJson(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`GitHub API ${response.status}: ${url}`);
  return response.json();
}
async function getText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GitHub raw ${response.status}: ${url}`);
  return response.text();
}
const normalize = name => String(name || "").normalize("NFKD")
  .replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

const root = await getJson(`${api}/contents/packs/_source/items?ref=${branch}`);
const folders = root.filter(entry => ["weapon", "armor"].includes(entry.name));
if (folders.length !== 2) throw new Error("Could not find both official weapon and armor source folders.");
const directories = await Promise.all(folders.map(folder => getJson(`${api}/contents/${folder.path}?ref=${branch}`)));
const files = directories.flat().filter(entry => entry.type === "file" && entry.name.endsWith(".yml") && entry.name !== "_folder.yml");
const data = {};
let weapons = 0, armor = 0;
for (let start = 0; start < files.length; start += 12) {
  const batch = files.slice(start, start + 12);
  const contents = await Promise.all(batch.map(file => getText(file.download_url)));
  for (let index = 0; index < contents.length; index++) {
    const item = parse(contents[index]);
    if (!item?._id || !item?.name || !item?.system || !["weapon", "equipment"].includes(item.type)) {
      throw new Error(`Could not parse item source record: ${batch[index].path}`);
    }
    const isWeapon = item.type === "weapon";
    const isArmor = item.type === "equipment" && ["light", "medium", "heavy", "shield"].includes(item.system.type?.value);
    if (!isWeapon && !isArmor) continue;
    const key = normalize(item.name);
    if (data[key] && data[key]._id !== item._id) {
      throw new Error(`Duplicate normalized item name "${item.name}" in ${batch[index].path}.`);
    }
    data[key] = item;
    if (isWeapon) weapons++;
    else armor++;
  }
}
if (weapons < 200 || armor < 50 || Object.keys(data).length < 300) {
  throw new Error(`Official item index unexpectedly small: ${weapons} weapons, ${armor} armor items.`);
}
const output = `// Generated from foundryvtt/dnd5e ${branch} packs/_source/items/{weapon,armor}. Do not edit manually.\\nexport const ITEM_INDEX_VERSION = ${JSON.stringify(branch)};\\nexport const ITEM_DATA = Object.freeze(${JSON.stringify(data)});\\n`;
await writeFile("item-data.js", output);
console.log(`Generated ${weapons} official weapons and ${armor} armor/shield items from dnd5e ${branch}.`);
