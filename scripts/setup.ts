import { input, confirm } from '@inquirer/prompts';
import pc from 'picocolors';
import validate from 'validate-npm-package-name';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SetupConfig {
  libraryName: string;
  displayName: string;
  description: string;
  authorName: string;
  authorEmail: string;
  githubUsername: string;
  keepExamples: boolean;
  reinitGit: boolean;
}

interface DerivedNames {
  scope: string | null;
  shortName: string;
  corePkg: string;
  playgroundPkg: string;
  docsPkg: string;
  rootPkg: string;
}

// ---------------------------------------------------------------------------
// Constants - file manifest
// ---------------------------------------------------------------------------

const TEXT_FILES = [
  'apps/playground/src/main.ts',
  'apps/playground/src/App.vue',
  'apps/playground/tsconfig.json',
  'apps/playground/vite.config.ts',
  '.github/workflows/build-test.yaml',
  'docs/.vitepress/config.ts',
  'docs/index.md',
  'README.md',
  'CONTRIBUTING.md',
  '.github/CODEOWNERS',
];

const EXAMPLE_COMPONENT_DIRS = [
  'packages/core/src/components/Button',
  'packages/core/src/components/Header',
  'packages/core/src/components/Page',
];

const EXAMPLE_COMPONENT_NAMES = ['Button', 'Header', 'Page'];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath: string, data: Record<string, unknown>): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

function replaceInFile(filePath: string, replacements: [string, string][]): boolean {
  if (!fs.existsSync(filePath)) return false;
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;
  for (const [search, replace] of replacements) {
    if (search && replace !== undefined && search !== replace) {
      content = content.split(search).join(replace);
    }
  }
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Smart defaults
// ---------------------------------------------------------------------------

function getGitConfig(key: string): string {
  try {
    return execSync(`git config ${key}`, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

function getCurrentConfig(): Partial<SetupConfig> {
  try {
    const corePkg = readJson('packages/core/package.json');
    const isTemplate = corePkg.name === '@vue3-lib/core';

    if (isTemplate) return {}; // First run

    const rootPkg = readJson('package.json');
    const authorStr = typeof rootPkg.author === 'string' ? rootPkg.author : '';

    return {
      libraryName: corePkg.name as string,
      description: (rootPkg.description as string) || undefined,
      authorName: authorStr.match(/^([^<]+)/)?.[1]?.trim() || undefined,
      authorEmail: authorStr.match(/<([^>]+)>/)?.[1] || undefined,
      githubUsername: (typeof rootPkg.repository === 'object' && rootPkg.repository !== null)
        ? ((rootPkg.repository as Record<string, string>).url?.match(/github\.com\/([^/]+)/)?.[1] || undefined)
        : undefined,
    };
  } catch {
    return {};
  }
}

function getDefaults(): Partial<SetupConfig> {
  const current = getCurrentConfig();
  const dirName = path.basename(process.cwd());

  return {
    libraryName: current.libraryName || dirName,
    authorName: current.authorName || getGitConfig('user.name'),
    authorEmail: current.authorEmail || getGitConfig('user.email'),
    description: current.description || 'Your package description',
    githubUsername: current.githubUsername || '',
  };
}

// ---------------------------------------------------------------------------
// Name derivation
// ---------------------------------------------------------------------------

function deriveNames(libraryName: string): DerivedNames {
  const isScoped = libraryName.startsWith('@');
  if (isScoped) {
    const [scope, shortName] = libraryName.split('/');
    return {
      scope,
      shortName,
      corePkg: libraryName,
      playgroundPkg: `${scope}/playground`,
      docsPkg: `${scope}/docs`,
      rootPkg: `${scope.slice(1)}-${shortName}`,
    };
  }
  return {
    scope: null,
    shortName: libraryName,
    corePkg: libraryName,
    playgroundPkg: `@${libraryName}/playground`,
    docsPkg: `@${libraryName}/docs`,
    rootPkg: libraryName,
  };
}

function toDisplayName(libraryName: string): string {
  return libraryName
    .replace(/^@[^/]+\//, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

// ---------------------------------------------------------------------------
// Prompt collection
// ---------------------------------------------------------------------------

async function collectConfig(): Promise<SetupConfig> {
  const defaults = getDefaults();

  console.log(pc.bold(pc.cyan('\n  Vue3 Component Library - Setup\n')));

  const libraryName = await input({
    message: 'Package name (npm-compatible, e.g., my-lib or @org/my-lib):',
    default: defaults.libraryName,
    validate: (value: string) => {
      const result = validate(value);
      if (!result.validForNewPackages) {
        return result.errors?.[0] || result.warnings?.[0] || 'Invalid package name';
      }
      return true;
    },
  });

  const displayName = await input({
    message: 'Display name (human-readable):',
    default: toDisplayName(libraryName),
  });

  const description = await input({
    message: 'Short description:',
    default: defaults.description || 'Your package description',
  });

  const authorName = await input({
    message: 'Author name:',
    default: defaults.authorName || '',
  });

  const authorEmail = await input({
    message: 'Author email:',
    default: defaults.authorEmail || '',
  });

  const githubUsername = await input({
    message: 'GitHub username (leave blank to skip):',
    default: defaults.githubUsername || '',
  });

  const keepExamples = await confirm({
    message: 'Keep example components (Button, Header, Page)?',
    default: true,
  });

  const reinitGit = await confirm({
    message: 'Start fresh git history?',
    default: false,
  });

  return { libraryName, displayName, description, authorName, authorEmail, githubUsername, keepExamples, reinitGit };
}

// ---------------------------------------------------------------------------
// Confirmation
// ---------------------------------------------------------------------------

async function confirmSetup(config: SetupConfig, derived: DerivedNames): Promise<boolean> {
  console.log(pc.bold('\n  Setup Summary:\n'));
  console.log(`    Library name:    ${pc.cyan(config.libraryName)}`);
  console.log(`    Display name:    ${pc.cyan(config.displayName)}`);
  console.log(`    Description:     ${pc.cyan(config.description)}`);
  console.log(`    Author:          ${pc.cyan(config.authorName)}${config.authorEmail ? ` <${config.authorEmail}>` : ''}`);
  console.log(`    GitHub username: ${pc.cyan(config.githubUsername || '(none)')}`);
  console.log(`    Keep examples:   ${pc.cyan(config.keepExamples ? 'Yes' : 'No')}`);
  console.log(`    Reinit git:      ${pc.cyan(config.reinitGit ? 'Yes' : 'No')}`);
  console.log();
  console.log(`    Core package:    ${pc.dim(derived.corePkg)}`);
  console.log(`    Playground:      ${pc.dim(derived.playgroundPkg)}`);
  console.log(`    Docs:            ${pc.dim(derived.docsPkg)}`);
  console.log(`    Root:            ${pc.dim(derived.rootPkg)}`);
  console.log();

  return confirm({ message: 'Proceed with these settings?' });
}

// ---------------------------------------------------------------------------
// Apply changes - package.json files
// ---------------------------------------------------------------------------

function updatePackageJsonFiles(config: SetupConfig, derived: DerivedNames): string[] {
  const modified: string[] = [];

  // --- Root package.json ---
  const rootPath = 'package.json';
  const root = readJson(rootPath) as Record<string, unknown>;

  root.name = derived.rootPkg;
  root.description = config.description;

  // Author string
  const authorParts = [config.authorName];
  if (config.authorEmail) authorParts.push(`<${config.authorEmail}>`);
  if (config.githubUsername) authorParts.push(`(https://github.com/${config.githubUsername})`);
  root.author = authorParts.join(' ');

  // Contributors
  if (Array.isArray(root.contributors) && root.contributors.length > 0) {
    (root.contributors as Record<string, string>[])[0] = {
      name: config.authorName,
      email: config.authorEmail,
    };
  }

  // Repository, homepage, bugs
  if (config.githubUsername) {
    root.repository = {
      type: 'git',
      url: `https://github.com/${config.githubUsername}/${derived.rootPkg}.git`,
    };
    root.homepage = `https://${config.githubUsername}.github.io/${derived.rootPkg}/`;
    root.bugs = {
      url: `https://github.com/${config.githubUsername}/${derived.rootPkg}/issues`,
    };
  }

  // Update --filter references in scripts
  if (typeof root.scripts === 'object' && root.scripts !== null) {
    const scripts = root.scripts as Record<string, string>;
    for (const key of Object.keys(scripts)) {
      scripts[key] = scripts[key]
        .split('@vue3-lib/core').join(derived.corePkg)
        .split('@vue3-lib/playground').join(derived.playgroundPkg)
        .split('@vue3-lib/docs').join(derived.docsPkg);
    }
  }

  writeJson(rootPath, root);
  modified.push(rootPath);
  console.log(pc.dim('  Updated: package.json'));

  // --- packages/core/package.json ---
  const corePath = 'packages/core/package.json';
  const core = readJson(corePath);
  core.name = derived.corePkg;
  writeJson(corePath, core);
  modified.push(corePath);
  console.log(pc.dim('  Updated: packages/core/package.json'));

  // --- apps/playground/package.json ---
  const playgroundPath = 'apps/playground/package.json';
  const playground = readJson(playgroundPath);
  playground.name = derived.playgroundPkg;

  // Update dependency key
  if (typeof playground.dependencies === 'object' && playground.dependencies !== null) {
    const deps = playground.dependencies as Record<string, string>;
    if ('@vue3-lib/core' in deps) {
      const val = deps['@vue3-lib/core'];
      delete deps['@vue3-lib/core'];
      deps[derived.corePkg] = val;
    }
  }

  writeJson(playgroundPath, playground);
  modified.push(playgroundPath);
  console.log(pc.dim('  Updated: apps/playground/package.json'));

  // --- docs/package.json ---
  const docsPath = 'docs/package.json';
  const docs = readJson(docsPath);
  docs.name = derived.docsPkg;

  if (typeof docs.dependencies === 'object' && docs.dependencies !== null) {
    const deps = docs.dependencies as Record<string, string>;
    if ('@vue3-lib/core' in deps) {
      const val = deps['@vue3-lib/core'];
      delete deps['@vue3-lib/core'];
      deps[derived.corePkg] = val;
    }
  }

  writeJson(docsPath, docs);
  modified.push(docsPath);
  console.log(pc.dim('  Updated: docs/package.json'));

  return modified;
}

// ---------------------------------------------------------------------------
// Apply changes - text files
// ---------------------------------------------------------------------------

function updateTextFiles(config: SetupConfig, derived: DerivedNames): string[] {
  const modified: string[] = [];

  // Build replacements array
  const replacements: [string, string][] = [
    ['@vue3-lib/core', derived.corePkg],
    ['@vue3-lib/playground', derived.playgroundPkg],
    ['@vue3-lib/docs', derived.docsPkg],
    ['vue3-component-library-template', derived.rootPkg],
    ['Vue3 Component Library template', config.displayName],
    ['Vue3 Component Library Template', config.displayName],
  ];

  // Only add author/github replacements if values are provided
  if (config.githubUsername) {
    replacements.push(['[USERNAME]', config.githubUsername]);
    replacements.push(['kaandesu', config.githubUsername]);
  }

  if (config.authorName && config.authorName !== 'Your name') {
    replacements.push(['Your name', config.authorName]);
  }

  if (config.authorEmail && config.authorEmail !== 'yourmail@mail.com') {
    replacements.push(['yourmail@mail.com', config.authorEmail]);
  }

  if (config.description && config.description !== 'Your package description') {
    replacements.push(['Your package description', config.description]);
  }

  for (const filePath of TEXT_FILES) {
    if (replaceInFile(filePath, replacements)) {
      modified.push(filePath);
      console.log(pc.dim(`  Updated: ${filePath}`));
    }
  }

  // Special handling for docs/.vitepress/config.ts base path
  const vitepressConfig = 'docs/.vitepress/config.ts';
  if (fs.existsSync(vitepressConfig)) {
    let content = fs.readFileSync(vitepressConfig, 'utf8');
    // The base path should use the short name (repo name)
    const basePath = `/${derived.shortName}/`;
    const oldBase = content.match(/base:\s*'([^']+)'/);
    if (oldBase && oldBase[1] !== basePath) {
      content = content.replace(/base:\s*'[^']+'/, `base: '${basePath}'`);
      fs.writeFileSync(vitepressConfig, content);
      // Only add to modified if not already there
      if (!modified.includes(vitepressConfig)) {
        modified.push(vitepressConfig);
        console.log(pc.dim(`  Updated: ${vitepressConfig} (base path)`));
      }
    }
  }

  return modified;
}

// ---------------------------------------------------------------------------
// Remove example components
// ---------------------------------------------------------------------------

function removeExampleComponents(config: SetupConfig, derived: DerivedNames): void {
  console.log(pc.dim('\n  Removing example components...'));

  // a. Delete component directories
  for (const dir of EXAMPLE_COMPONENT_DIRS) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      console.log(pc.dim(`    Removed: ${dir}/`));
    }
  }

  // b. Replace components/index.ts with minimal placeholder
  const indexPath = 'packages/core/src/components/index.ts';
  fs.writeFileSync(indexPath, [
    '// Add your component exports here',
    "// Example: export { default as MyComponent } from './MyComponent/MyComponent.vue';",
    '',
  ].join('\n'));
  console.log(pc.dim('    Updated: packages/core/src/components/index.ts'));

  // c. Update vite.config.ts - remove component build entries
  const viteConfigPath = 'packages/core/vite.config.ts';
  if (fs.existsSync(viteConfigPath)) {
    let content = fs.readFileSync(viteConfigPath, 'utf8');
    // Remove component entry lines, keeping only the index entry
    for (const name of EXAMPLE_COMPONENT_NAMES) {
      // Match lines like:  'components/Button': resolve(__dirname, '...'),
      const pattern = new RegExp(`\\s*'components/${name}':\\s*resolve\\([^)]+\\),?\\n`, 'g');
      content = content.replace(pattern, '\n');
    }
    // Clean up any trailing comma before closing brace in entry object
    content = content.replace(/,(\s*\})/g, '$1');
    fs.writeFileSync(viteConfigPath, content);
    console.log(pc.dim('    Updated: packages/core/vite.config.ts'));
  }

  // d. Update packages/core/package.json - remove component exports
  const corePkgPath = 'packages/core/package.json';
  const corePkg = readJson(corePkgPath);
  if (typeof corePkg.exports === 'object' && corePkg.exports !== null) {
    const exports = corePkg.exports as Record<string, unknown>;
    for (const name of EXAMPLE_COMPONENT_NAMES) {
      delete exports[`./${name}`];
    }
  }
  writeJson(corePkgPath, corePkg);
  console.log(pc.dim('    Updated: packages/core/package.json'));

  // e. Update playground App.vue with minimal placeholder
  const appVuePath = 'apps/playground/src/App.vue';
  const appVueContent = `<script setup lang="ts">
// Import your components here
// import { MyComponent } from '${derived.corePkg}';
</script>

<template>
  <div style="padding: 2rem; font-family: sans-serif;">
    <h1>${config.displayName}</h1>
    <p>Setup complete! Start building your components.</p>
  </div>
</template>
`;
  fs.writeFileSync(appVuePath, appVueContent);
  console.log(pc.dim('    Updated: apps/playground/src/App.vue'));

  // f. Check for stray story files outside component dirs
  const storybookDir = '.storybook';
  if (fs.existsSync(storybookDir)) {
    for (const name of EXAMPLE_COMPONENT_NAMES) {
      const storyFile = path.join(storybookDir, `${name}.stories.ts`);
      if (fs.existsSync(storyFile)) {
        fs.rmSync(storyFile, { force: true });
        console.log(pc.dim(`    Removed: ${storyFile}`));
      }
    }
  }

  // g. Check for test files outside component dirs
  const testDirs = ['packages/core/src/__tests__', 'packages/core/tests'];
  for (const testDir of testDirs) {
    if (fs.existsSync(testDir)) {
      for (const name of EXAMPLE_COMPONENT_NAMES) {
        for (const ext of ['.test.ts', '.spec.ts', '.test.tsx', '.spec.tsx']) {
          const testFile = path.join(testDir, `${name}${ext}`);
          if (fs.existsSync(testFile)) {
            fs.rmSync(testFile, { force: true });
            console.log(pc.dim(`    Removed: ${testFile}`));
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Git reinitialization
// ---------------------------------------------------------------------------

async function reinitializeGit(config: SetupConfig, derived: DerivedNames): Promise<void> {
  console.log(pc.dim('\n  Reinitializing git history...'));

  // a. Remove .git directory
  fs.rmSync('.git', { recursive: true, force: true });

  // b. Run git init
  execSync('git init', { stdio: 'inherit' });
  console.log(pc.green('  Git reinitialized.'));

  // c. Ask if user wants to commit
  const shouldCommit = await confirm({
    message: 'Stage and commit all files?',
    default: true,
  });

  if (shouldCommit) {
    // d. Ask for commit message
    const commitMsg = await input({
      message: 'Commit message:',
      default: 'Initial commit from vue3-component-library-template',
    });

    execSync('git add -A', { stdio: 'inherit' });
    // Escape double quotes in commit message
    const safeMsg = commitMsg.replace(/"/g, '\\"');
    execSync(`git commit -m "${safeMsg}"`, { stdio: 'inherit' });
    console.log(pc.green('  Initial commit created.'));
  }

  // e. Ask for remote URL
  const defaultRemote = config.githubUsername
    ? `https://github.com/${config.githubUsername}/${derived.shortName}.git`
    : '';

  const repoUrl = await input({
    message: 'GitHub repository URL (leave blank to skip):',
    default: defaultRemote,
  });

  if (repoUrl) {
    execSync(`git remote add origin ${repoUrl}`, { stdio: 'inherit' });
    console.log(pc.dim(`  Remote set: ${repoUrl}`));
  }
}

// ---------------------------------------------------------------------------
// Post-setup: pnpm install
// ---------------------------------------------------------------------------

function runPnpmInstall(): boolean {
  console.log(pc.dim('\n  Running pnpm install to regenerate lock file...'));
  try {
    execSync('pnpm install', { stdio: 'inherit' });
    return true;
  } catch {
    console.log(pc.yellow('\n  Warning: pnpm install failed. Please run it manually.'));
    return false;
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const config = await collectConfig();
  const derived = deriveNames(config.libraryName);
  const proceed = await confirmSetup(config, derived);

  if (!proceed) {
    console.log(pc.yellow('\n  Setup cancelled.\n'));
    process.exit(0);
  }

  console.log(pc.bold('\n  Applying changes...\n'));

  const pkgModified = updatePackageJsonFiles(config, derived);
  const textModified = updateTextFiles(config, derived);
  const allModified = [...pkgModified, ...textModified];

  // Remove example components if requested (before pnpm install)
  if (!config.keepExamples) {
    removeExampleComponents(config, derived);
  }

  runPnpmInstall();

  // Git reinitialization runs LAST (after all file updates and pnpm install)
  if (config.reinitGit) {
    await reinitializeGit(config, derived);
  }

  console.log(pc.bold(pc.green(`\n  Setup complete! ${allModified.length} files modified.\n`)));
  console.log(pc.dim('  Run `pnpm build` to verify everything works.\n'));
}

main().catch((err) => {
  if (err instanceof Error && err.message.includes('User force closed')) {
    console.log(pc.yellow('\n  Setup cancelled.\n'));
    process.exit(0);
  }
  console.error(pc.red('\n  Setup failed:'), err);
  process.exit(1);
});
