import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const slug = process.argv[2];
if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
  console.error('Usage: npm run new -- <project-slug>  (letters, numbers, -, _ only)');
  process.exit(1);
}

const templateDir = path.join(ROOT, 'projects', '_template');
const targetDir = path.join(ROOT, 'projects', slug);

if (fs.existsSync(targetDir)) {
  console.error(`Project already exists: ${targetDir}`);
  process.exit(1);
}

fs.cpSync(templateDir, targetDir, { recursive: true });

// Update title in config.js
const configPath = path.join(targetDir, 'config.js');
let cfg = fs.readFileSync(configPath, 'utf8');
cfg = cfg.replace("title: 'Template MV'", `title: '${slug}'`);
fs.writeFileSync(configPath, cfg, 'utf8');

console.log(`Created new MV project at: ${targetDir}`);
console.log(`Preview in browser: npm run dev -- ${slug}`);
