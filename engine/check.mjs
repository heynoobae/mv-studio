import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const project = process.argv[2] || '_template';
const projectDir = path.join(ROOT, 'projects', project);

if (!fs.existsSync(projectDir)) {
  console.error(`Project not found: projects/${project}`);
  process.exit(1);
}

function walkJs(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'frames' || entry.name === 'output') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJs(full, out);
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

const jsFiles = walkJs(projectDir);
const errors = [];

for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  } catch (err) {
    errors.push(`Syntax error in ${path.relative(ROOT, file)}:\n${err.stderr || err.message}`);
  }
}

try {
  const cfgMod = await import(pathToFileURL(path.join(projectDir, 'config.js')).href);
  const cfg = cfgMod.config;
  if (!cfg || !Array.isArray(cfg.chapters) || cfg.chapters.length === 0) {
    errors.push('config.js must export config.chapters with at least one chapter.');
  } else {
    for (const ch of cfg.chapters) {
      const chPath = path.join(projectDir, 'ch', ch.file);
      if (!fs.existsSync(chPath)) {
        errors.push(`Missing chapter file: projects/${project}/ch/${ch.file}`);
      }
      if (ch.end <= ch.start) {
        errors.push(`Invalid chapter range for ${ch.id}: start=${ch.start}, end=${ch.end}`);
      }
    }
  }
} catch (err) {
  errors.push(`Failed to import config.js: ${err.message}`);
}

if (errors.length > 0) {
  console.error(errors.join('\n\n'));
  process.exit(1);
}

console.log(`OK: Checked ${jsFiles.length} JS files in projects/${project} — no syntax or config issues.`);
