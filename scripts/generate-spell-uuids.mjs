import { writeFile } from "node:fs/promises";

const branch = "6.2.x";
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
const root = await getJson(`${api}/contents/packs/_source/spells?ref=${branch}`);
const folders = root.filter(entry => entry.type === "dir");
const directories = await Promise.all(folders.map(folder =>
  getJson(`${api}/contents/${folder.path}?ref=${branch}`)));
const files = directories.flat().filter(entry => entry.type === "file" && entry.name.endsWith(".yml") && entry.name !== "_folder.yml");
const spells = {};
for (let start = 0; start < files.length; start += 12) {
  const batch = files.slice(start, start + 12);
  const contents = await Promise.all(batch.map(file => getText(file.download_url)));
  for (const source of contents) {
    const id = source.match(/^_id:\s*([A-Za-z0-9]+)\s*$/m)?.[1];
    const name = source.match(/^name:\s*(.+?)\s*$/m)?.[1]?.replace(/^["']|["']$/g, "");
    if (!id || !name) throw new Error("Could not parse a spell source record.");
    const key = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    spells[key] = `Compendium.dnd5e.spells.Item.${id}`;
  }
}
if (Object.keys(spells).length < 250) throw new Error(`Spell index unexpectedly small: ${Object.keys(spells).length}`);
const output = `// Generated from foundryvtt/dnd5e ${branch} packs/_source/spells. Do not edit manually.\nexport const SPELL_INDEX_VERSION = ${JSON.stringify(branch)};\nexport const SPELL_UUIDS = Object.freeze(${JSON.stringify(spells, null, 2)});\n`;
await writeFile("spell-uuids.js", output);
console.log(`Generated ${Object.keys(spells).length} compendium spell UUIDs from dnd5e ${branch}.`);
