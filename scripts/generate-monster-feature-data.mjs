import { writeFile } from "node:fs/promises";
import { parse } from "yaml";
const branch = "6.1.x";
const api = "https://api.github.com/repos/foundryvtt/dnd5e";
const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
async function getJson(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error("GitHub API " + response.status + ": " + url);
  return response.json();
}
async function getText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("GitHub raw " + response.status + ": " + url);
  return response.text();
}
const normalize = name => String(name || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const entries = await getJson(api + "/contents/packs/_source/monsterfeatures?ref=" + branch);
const files = entries.filter(entry => entry.type === "file" && entry.name.endsWith(".yml") && entry.name !== "_folder.yml");
const features = {};
for (let start = 0; start < files.length; start += 12) {
  const batch = files.slice(start, start + 12);
  const contents = await Promise.all(batch.map(file => getText(file.download_url)));
  for (let index = 0; index < contents.length; index++) {
    const feature = parse(contents[index]);
    if (!feature?._id || !feature?.name || !feature.system || !["feat", "weapon"].includes(feature.type)) {
      throw new Error("Could not parse monster feature source record: " + batch[index].path);
    }
    const key = normalize(feature.name);
    if (features[key]) throw new Error("Duplicate normalized monster feature name: " + feature.name);
    features[key] = feature;
  }
}
if (Object.keys(features).length < 200) throw new Error("Monster feature index unexpectedly small: " + Object.keys(features).length);
const output = "// Generated from foundryvtt/dnd5e " + branch + " packs/_source/monsterfeatures. Do not edit manually.\n"
  + "export const MONSTER_FEATURE_INDEX_VERSION = " + JSON.stringify(branch) + ";\n"
  + "export const MONSTER_FEATURE_DATA = Object.freeze(" + JSON.stringify(features) + ");\n";
await writeFile("monster-feature-data.js", output);
console.log("Generated " + Object.keys(features).length + " complete monster feature documents from dnd5e " + branch + ".");
