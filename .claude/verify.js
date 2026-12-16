// The one check command of this project (verify convention): exit 0 = green, otherwise broken.
// Plugin repository only (pluginmaster.json, read live by Dalamud clients). No build, no tests:
// it checks what a hand edit breaks.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const REQUIRED = ["Author", "Name", "InternalName", "AssemblyVersion", "DalamudApiLevel", "DownloadLinkInstall"];
const errors = [];

let plugins;
try {
  plugins = JSON.parse(fs.readFileSync(path.join(root, "pluginmaster.json"), "utf8"));
} catch (e) {
  errors.push(`pluginmaster.json does not parse: ${e.message}`);
}

if (plugins !== undefined && !Array.isArray(plugins)) errors.push("pluginmaster.json is not an array");

const seen = new Set();
for (const p of Array.isArray(plugins) ? plugins : []) {
  const name = p.InternalName || "?";
  for (const k of REQUIRED) if (p[k] === undefined || p[k] === "") errors.push(`pluginmaster.json: ${name} without ${k}`);
  if (seen.has(p.InternalName)) errors.push(`pluginmaster.json: duplicate InternalName ${name}`);
  seen.add(p.InternalName);
}

if (errors.length) {
  errors.forEach((e) => console.log(e));
  console.log("verify.js: RED");
  process.exit(1);
}
console.log(`verify.js: green (pluginmaster.json, ${plugins.length} entries)`);
