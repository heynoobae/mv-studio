#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { renderSingleFrame } from '../engine/render.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.MV_WORKSPACE_ROOT || path.resolve(__dirname, '..'));

const IGNORE_DIRS = new Set(['node_modules', '.git', 'frames', '.previews', 'output']);

function resolveSafe(relPath = '.') {
  const full = path.resolve(ROOT, relPath);
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) {
    throw new Error(`Path escapes workspace root: ${relPath}`);
  }
  return full;
}

function runGit(args) {
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  }).trim();
}

function walkFiles(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name) || entry.name === '.DS_Store') continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full);
    if (entry.isDirectory()) {
      walkFiles(full, base, out);
    } else {
      out.push(rel);
    }
  }
  return out;
}

const server = new McpServer({
  name: 'mv-studio-mcp',
  version: '1.0.0',
});

// 1. list_files
server.tool(
  'list_files',
  'List files in the MV workspace (or a subdirectory), ignoring node_modules/.git/frames.',
  {
    dir: z.string().optional().describe('Relative directory path inside workspace, default "."'),
  },
  async ({ dir = '.' }) => {
    const target = resolveSafe(dir);
    if (!fs.existsSync(target)) {
      return { content: [{ type: 'text', text: `Directory not found: ${dir}` }], isError: true };
    }
    const files = walkFiles(target, ROOT);
    return {
      content: [{ type: 'text', text: files.length ? files.join('\n') : '(empty)' }],
    };
  }
);

// 2. read_file
server.tool(
  'read_file',
  'Read a UTF-8 text file in the MV workspace, with optional 1-based line range.',
  {
    path: z.string().describe('Relative path to the file'),
    start_line: z.number().int().min(1).optional(),
    end_line: z.number().int().min(1).optional(),
  },
  async ({ path: relPath, start_line, end_line }) => {
    const full = resolveSafe(relPath);
    if (!fs.existsSync(full)) {
      return { content: [{ type: 'text', text: `File not found: ${relPath}` }], isError: true };
    }
    const lines = fs.readFileSync(full, 'utf8').split('\n');
    const s = Math.max(1, start_line || 1);
    const e = Math.min(lines.length, end_line || lines.length);
    const numbered = lines
      .slice(s - 1, e)
      .map((line, i) => `${s + i}: ${line}`)
      .join('\n');
    return { content: [{ type: 'text', text: numbered }] };
  }
);

// 3. write_file
server.tool(
  'write_file',
  'Create or overwrite a text file inside the MV workspace.',
  {
    path: z.string().describe('Relative path to the file'),
    content: z.string().describe('Full file content'),
  },
  async ({ path: relPath, content }) => {
    const full = resolveSafe(relPath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
    return { content: [{ type: 'text', text: `Wrote ${relPath} (${content.length} chars)` }] };
  }
);

// 4. edit_file
server.tool(
  'edit_file',
  'Replace an exact target snippet in an existing file inside the MV workspace.',
  {
    path: z.string().describe('Relative path to the file'),
    target: z.string().describe('Exact text to replace'),
    replacement: z.string().describe('Replacement text'),
  },
  async ({ path: relPath, target, replacement }) => {
    const full = resolveSafe(relPath);
    if (!fs.existsSync(full)) {
      return { content: [{ type: 'text', text: `File not found: ${relPath}` }], isError: true };
    }
    const raw = fs.readFileSync(full, 'utf8');
    if (!raw.includes(target)) {
      return {
        content: [{ type: 'text', text: `Target snippet not found in ${relPath}` }],
        isError: true,
      };
    }
    const updated = raw.replaceAll(target, replacement);
    fs.writeFileSync(full, updated, 'utf8');
    return { content: [{ type: 'text', text: `Edited ${relPath} successfully.` }] };
  }
);

// 5. search_text
server.tool(
  'search_text',
  'Search for a substring across text files in the workspace (or a subdirectory).',
  {
    query: z.string().describe('Substring to search for (case-insensitive)'),
    dir: z.string().optional().describe('Optional relative directory to search in'),
  },
  async ({ query, dir = '.' }) => {
    const target = resolveSafe(dir);
    const files = walkFiles(target, ROOT);
    const q = query.toLowerCase();
    const hits = [];
    for (const rel of files) {
      if (!/\.(js|mjs|html|css|json|md|txt)$/i.test(rel)) continue;
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q)) {
          hits.push(`${rel}:${idx + 1}: ${line.trim()}`);
        }
      });
      if (hits.length >= 100) break;
    }
    return {
      content: [{ type: 'text', text: hits.length ? hits.join('\n') : 'No matches found.' }],
    };
  }
);

// 6. git_status
server.tool(
  'git_status',
  'Show current git branch and working tree status.',
  {},
  async () => {
    const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
    const status = runGit(['status', '--short']);
    return {
      content: [{ type: 'text', text: `Branch: ${branch}\n${status || '(clean)'}` }],
    };
  }
);

// 7. git_diff
server.tool(
  'git_diff',
  'Show git diff for unstaged or staged changes.',
  {
    staged: z.boolean().optional().describe('If true, show staged diff (--cached)'),
    path: z.string().optional().describe('Optional relative file/folder path'),
  },
  async ({ staged = false, path: relPath }) => {
    const args = ['diff'];
    if (staged) args.push('--cached');
    if (relPath) {
      resolveSafe(relPath);
      args.push('--', relPath);
    }
    const diff = runGit(args);
    return { content: [{ type: 'text', text: diff || '(no diff)' }] };
  }
);

// 8. git_log
server.tool(
  'git_log',
  'Show recent git commit history.',
  {
    limit: z.number().int().min(1).max(50).optional().describe('Number of commits, default 10'),
  },
  async ({ limit = 10 }) => {
    const log = runGit(['log', `-${limit}`, '--oneline', '--decorate']);
    return { content: [{ type: 'text', text: log || '(no commits yet)' }] };
  }
);

// 9. git_branch
server.tool(
  'git_branch',
  'List git branches, or create/switch to a safe working branch.',
  {
    action: z.enum(['list', 'switch', 'create']).describe('Branch action'),
    name: z.string().optional().describe('Branch name (required for switch/create)'),
  },
  async ({ action, name }) => {
    if (action === 'list') {
      return { content: [{ type: 'text', text: runGit(['branch', '-a']) }] };
    }
    if (!name || !/^[a-zA-Z0-9/_-]+$/.test(name)) {
      return { content: [{ type: 'text', text: 'Invalid branch name.' }], isError: true };
    }
    if (action === 'create') {
      runGit(['checkout', '-b', name]);
      return { content: [{ type: 'text', text: `Created and switched to branch: ${name}` }] };
    }
    runGit(['checkout', name]);
    return { content: [{ type: 'text', text: `Switched to branch: ${name}` }] };
  }
);

// 10. git_commit
server.tool(
  'git_commit',
  'Stage specified relative paths (or all changes if omitted) and create a local git commit.',
  {
    message: z.string().min(1).describe('Commit message'),
    paths: z.array(z.string()).optional().describe('Optional list of relative paths to stage'),
  },
  async ({ message, paths }) => {
    if (paths && paths.length > 0) {
      for (const p of paths) resolveSafe(p);
      runGit(['add', '--', ...paths]);
    } else {
      runGit(['add', '-A']);
    }
    const out = runGit(['commit', '-m', message]);
    return { content: [{ type: 'text', text: out }] };
  }
);

// 11. check_project
server.tool(
  'check_project',
  'Validate JS syntax and chapter timeline continuity for a project under projects/<project>.',
  {
    project: z.string().describe('Project folder name under projects/, e.g. "zhiwo" or "_template"'),
  },
  async ({ project }) => {
    const projectDir = resolveSafe(path.join('projects', project));
    if (!fs.existsSync(projectDir)) {
      return { content: [{ type: 'text', text: `Project not found: ${project}` }], isError: true };
    }
    const jsFiles = walkFiles(projectDir, ROOT).filter((f) => f.endsWith('.js'));
    const errors = [];
    for (const rel of jsFiles) {
      try {
        execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
      } catch (err) {
        errors.push(`Syntax error in ${rel}:\n${err.stderr || err.message}`);
      }
    }
    // Check config chapters
    try {
      const cfgMod = await import(path.join(projectDir, 'config.js') + `?v=${Date.now()}`);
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
      return { content: [{ type: 'text', text: errors.join('\n\n') }], isError: true };
    }
    return {
      content: [
        {
          type: 'text',
          text: `OK: Checked ${jsFiles.length} JS files in projects/${project} — no syntax or config issues.`,
        },
      ],
    };
  }
);

// 12. render_preview
server.tool(
  'render_preview',
  'Render a single deterministic frame of a project at timestamp t (seconds) using headless Chrome and return the PNG image for visual inspection.',
  {
    project: z.string().describe('Project folder name under projects/'),
    t: z.number().min(0).describe('Timestamp in seconds'),
    width: z.number().int().min(320).max(1920).optional().describe('Preview width, default 1280'),
    height: z.number().int().min(180).max(1080).optional().describe('Preview height, default 720'),
  },
  async ({ project, t, width = 1280, height = 720 }) => {
    const outPath = await renderSingleFrame({ project, t, width, height });
    const imgBase64 = fs.readFileSync(outPath).toString('base64');
    const rel = path.relative(ROOT, outPath);
    return {
      content: [
        {
          type: 'text',
          text: `Rendered preview for "${project}" at t=${t}s (${width}x${height}) -> ${rel}`,
        },
        {
          type: 'image',
          data: imgBase64,
          mimeType: 'image/png',
        },
      ],
    };
  }
);

// 13. get_project_context
server.tool(
  'get_project_context',
  'One-shot session resume bundle: returns HANDOFF.md, config.js, git branch/status/recent commits, and project file list so a new session can resume with zero context loss.',
  {
    project: z.string().describe('Project folder name under projects/, e.g. "zhiwo" or "_template"'),
  },
  async ({ project }) => {
    const projectDir = resolveSafe(path.join('projects', project));
    if (!fs.existsSync(projectDir)) {
      return { content: [{ type: 'text', text: `Project not found: ${project}` }], isError: true };
    }
    const readIfExists = (rel) => {
      const full = path.join(projectDir, rel);
      return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '(not created yet)';
    };
    const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
    const status = runGit(['status', '--short']) || '(clean)';
    const log = runGit(['log', '-5', '--oneline', '--decorate']) || '(no commits)';
    const files = walkFiles(projectDir, ROOT);

    const bundle = [
      `=== PROJECT CONTEXT: ${project} ===`,
      `Git Branch: ${branch}`,
      `Git Status:\n${status}`,
      `Recent Commits:\n${log}`,
      `Project Files:\n${files.join('\n')}`,
      `\n--- HANDOFF.md ---\n${readIfExists('HANDOFF.md')}`,
      `\n--- config.js ---\n${readIfExists('config.js')}`,
    ].join('\n\n');

    return { content: [{ type: 'text', text: bundle }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
