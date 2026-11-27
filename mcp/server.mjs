#!/usr/bin/env node
// Lean local MCP server for Gemini.app (complements Linked Folder with visual preview, syntax check, and safe Git)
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
    if (entry.isDirectory()) walkFiles(full, base, out);
    else out.push(rel);
  }
  return out;
}

const server = new McpServer({
  name: 'mv-studio',
  version: '1.0.0',
});

// 1. render_preview — visual self-check loop
server.tool(
  'render_preview',
  'Render a deterministic frame of projects/<project> at timestamp t (seconds) via headless Chrome and return the PNG image for visual inspection.',
  {
    project: z.string().describe('Project slug under projects/, e.g. "zhiwo" or "_template"'),
    t: z.number().min(0).describe('Timestamp in seconds'),
    width: z.number().int().min(320).max(1920).optional().describe('Preview width (default 1280)'),
    height: z.number().int().min(180).max(1080).optional().describe('Preview height (default 720)'),
  },
  async ({ project, t, width = 1280, height = 720 }) => {
    const outPath = await renderSingleFrame({ project, t, width, height });
    const imgBase64 = fs.readFileSync(outPath).toString('base64');
    const rel = path.relative(ROOT, outPath);
    return {
      content: [
        { type: 'text', text: `Rendered "${project}" at t=${t}s (${width}x${height}) -> ${rel}` },
        { type: 'image', data: imgBase64, mimeType: 'image/png' },
      ],
    };
  }
);

// 2. check_project — syntax & timeline validator
server.tool(
  'check_project',
  'Validate JS syntax and chapter timeline configuration for projects/<project>.',
  {
    project: z.string().describe('Project slug under projects/'),
  },
  async ({ project }) => {
    const out = execFileSync(process.execPath, [path.join(ROOT, 'engine/check.mjs'), project], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim();
    return { content: [{ type: 'text', text: out }] };
  }
);

// 3. get_project_context — one-shot session resume bundle
server.tool(
  'get_project_context',
  'Return HANDOFF.md, config.js, git status/branch/recent commits, and project file list so a new session can resume with zero context loss.',
  {
    project: z.string().describe('Project slug under projects/'),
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

// 4. git_status
server.tool(
  'git_status',
  'Show current git branch and working tree status.',
  {},
  async () => {
    const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']);
    const status = runGit(['status', '--short']);
    return { content: [{ type: 'text', text: `Branch: ${branch}\n${status || '(clean)'}` }] };
  }
);

// 5. git_diff
server.tool(
  'git_diff',
  'Show git diff for unstaged or staged changes.',
  {
    staged: z.boolean().optional(),
    path: z.string().optional().describe('Optional relative path'),
  },
  async ({ staged = false, path: relPath }) => {
    const args = ['diff'];
    if (staged) args.push('--cached');
    if (relPath) {
      resolveSafe(relPath);
      args.push('--', relPath);
    }
    return { content: [{ type: 'text', text: runGit(args) || '(no diff)' }] };
  }
);

// 6. git_branch
server.tool(
  'git_branch',
  'List git branches or create/switch to a safe working branch.',
  {
    action: z.enum(['list', 'switch', 'create']),
    name: z.string().optional(),
  },
  async ({ action, name }) => {
    if (action === 'list') return { content: [{ type: 'text', text: runGit(['branch', '-a']) }] };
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

// 7. git_commit
server.tool(
  'git_commit',
  'Stage specified relative paths (or all changes) and create a local git commit.',
  {
    message: z.string().min(1),
    paths: z.array(z.string()).optional(),
  },
  async ({ message, paths }) => {
    if (paths && paths.length > 0) {
      for (const p of paths) resolveSafe(p);
      runGit(['add', '--', ...paths]);
    } else {
      runGit(['add', '-A']);
    }
    return { content: [{ type: 'text', text: runGit(['commit', '-m', message]) }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
