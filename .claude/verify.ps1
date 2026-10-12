# .claude/verify.ps1 — das EINE Pruefkommando dieses Projekts (Verify-Konvention, globale CLAUDE.md).
#   exit 0 = gruen; exit != 0 = kaputt, Fehler in der Ausgabe.
#
# Plugin-Repo (pluginmaster.json) plus statische Website (src/). Kein Build, keine Tests —
# geprueft wird, was beim Hand-Edit kaputtgeht:
#   * pluginmaster.json parst und jeder Eintrag hat die Felder, die Dalamud zum Anzeigen braucht
#   * jede lokal verlinkte Datei (src="", href="") in src/*.html existiert
# Angelegt 2026-10-12 (vorher Starter).

$ErrorActionPreference = 'Continue'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $root

node -e @'
const fs = require("fs"), path = require("path");
let bad = 0;
const fail = (m) => { console.log(m); bad++; };

let plugins = [];
try { plugins = JSON.parse(fs.readFileSync("pluginmaster.json", "utf8")); }
catch (e) { fail("pluginmaster.json parst nicht: " + e.message); }
const REQUIRED = ["Author", "Name", "InternalName", "AssemblyVersion", "DalamudApiLevel", "DownloadLinkInstall"];
for (const p of Array.isArray(plugins) ? plugins : [])
  for (const k of REQUIRED)
    if (p[k] === undefined || p[k] === "") fail(`pluginmaster.json: ${p.InternalName || "?"} ohne ${k}`);

for (const f of fs.readdirSync("src").filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join("src", f), "utf8");
  for (const m of html.matchAll(/(?:src|href)="([^"#?]+)"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|data:|\/\/)/i.test(ref)) continue;
    if (!fs.existsSync(path.join("src", ref))) fail(`src/${f}: verlinkte Datei fehlt: ${ref}`);
  }
}
process.exit(bad ? 1 : 0);
'@
if ($LASTEXITCODE -ne 0) { Write-Output 'verify.ps1: ROT'; exit 1 }
Write-Output 'verify.ps1: gruen (pluginmaster.json, Website-Verweise)'
exit 0
