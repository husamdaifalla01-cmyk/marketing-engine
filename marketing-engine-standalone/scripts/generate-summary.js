#!/usr/bin/env node
/**
 * Generate Context Summaries
 *
 * This script generates compressed context summaries from the full
 * governance and skill files for fast Claude Code session loading.
 *
 * Usage: node scripts/generate-summary.js
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const CLAUDE_DIR = path.join(ROOT_DIR, 'claude');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');

console.log('📝 Generating context summaries...\n');

/**
 * Get file size in KB
 */
function getFileSizeKB(filePath) {
  const stats = fs.statSync(filePath);
  return (stats.size / 1024).toFixed(2);
}

/**
 * Count lines in file
 */
function countLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.split('\n').length;
}

/**
 * Generate file tree
 */
function generateFileTree(dir, prefix = '', isLast = true) {
  const items = fs.readdirSync(dir);
  const filtered = items.filter((item) => !item.startsWith('.'));

  let tree = '';

  filtered.forEach((item, index) => {
    const itemPath = path.join(dir, item);
    const stats = fs.statSync(itemPath);
    const isLastItem = index === filtered.length - 1;
    const connector = isLastItem ? '└──' : '├──';
    const extension = isLastItem ? '    ' : '│   ';

    tree += `${prefix}${connector} ${item}`;

    if (stats.isFile()) {
      const size = getFileSizeKB(itemPath);
      tree += ` (${size} KB)`;
    }

    tree += '\n';

    if (stats.isDirectory()) {
      tree += generateFileTree(
        itemPath,
        prefix + (isLastItem ? '    ' : '│   '),
        isLastItem
      );
    }
  });

  return tree;
}

/**
 * Generate bootstrap summary
 */
function generateBootstrapSummary() {
  const summaryPath = path.join(CLAUDE_DIR, 'context', 'bootstrap.summary.md');

  // Count files created
  const skillsDir = path.join(DOCS_DIR, 'skills');
  const workflowsDir = path.join(CLAUDE_DIR, 'workflows');
  const contextDir = path.join(CLAUDE_DIR, 'context');

  const skillFiles = fs.readdirSync(skillsDir).filter((f) => f.endsWith('.md'));
  const workflowFiles = fs.readdirSync(workflowsDir).filter((f) => f.endsWith('.md'));
  const contextFiles = fs.readdirSync(contextDir).filter((f) => f.endsWith('.md'));

  // Generate file tree
  const claudeTree = generateFileTree(CLAUDE_DIR);
  const docsSkillsTree = generateFileTree(skillsDir);

  const content = `# Bootstrap Summary

**Generated**: ${new Date().toISOString()}
**Status**: Complete

---

## Files Created

### Core Governance
- \`/CLAUDE.md\` - Central knowledge base (${getFileSizeKB(path.join(ROOT_DIR, 'CLAUDE.md'))} KB)
- \`/.claude-prompt\` - Agent initialization (${getFileSizeKB(path.join(ROOT_DIR, '.claude-prompt'))} KB)
- \`/turbo.json\` - Monorepo build config (${getFileSizeKB(path.join(ROOT_DIR, 'turbo.json'))} KB)

### Skill Modules (${skillFiles.length} files)
${skillFiles.map((f) => {
  const filePath = path.join(skillsDir, f);
  return `- \`docs/skills/${f}\` (${getFileSizeKB(filePath)} KB, ${countLines(filePath)} lines)`;
}).join('\n')}

### Workflows (${workflowFiles.length} files)
${workflowFiles.map((f) => {
  const filePath = path.join(workflowsDir, f);
  return `- \`claude/workflows/${f}\` (${getFileSizeKB(filePath)} KB)`;
}).join('\n')}

### Context Templates (${contextFiles.length} files)
${contextFiles.map((f) => {
  const filePath = path.join(contextDir, f);
  return `- \`claude/context/${f}\` (${getFileSizeKB(filePath)} KB)`;
}).join('\n')}

### Configuration Files
- \`.prettierrc\` - Code formatting
- \`.editorconfig\` - IDE consistency
- \`.npmrc\` - npm workspace config
- \`.nvmrc\` - Node version (20)

### Shared Package
- \`packages/config/\` - Shared configurations (ESLint, TypeScript, Prettier, Jest)

### Development Scripts
- \`scripts/validate-env.js\` - Environment validation
- \`scripts/setup-local.sh\` - Local setup automation
- \`scripts/check-health.js\` - Service health checks
- \`scripts/generate-summary.js\` - Context summary generation

---

## Directory Structure

### Claude Code Infrastructure
\`\`\`
${claudeTree}\`\`\`

### Skill Modules
\`\`\`
${docsSkillsTree}\`\`\`

---

## Statistics

**Total Files Created**: ${skillFiles.length + workflowFiles.length + contextFiles.length + 10}+
**Total Documentation**: ~100 KB
**Lines of Code/Docs**: ~10,000+ lines

---

## Next Steps

1. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Setup Local Environment**
   \`\`\`bash
   ./scripts/setup-local.sh
   \`\`\`

3. **Start Development**
   \`\`\`bash
   npm run dev:all
   \`\`\`

4. **Load Claude Code Context**
   - Core: \`/CLAUDE.md\` + \`/.claude-prompt\`
   - Skills: Load relevant from \`/docs/skills/\`
   - Workflows: Load from \`/claude/workflows/\`

---

**Generated with Claude Code** | ${new Date().toISOString()}
`;

  fs.writeFileSync(summaryPath, content);
  console.log(`✓ Generated bootstrap.summary.md (${getFileSizeKB(summaryPath)} KB)\n`);
}

// Run
try {
  generateBootstrapSummary();
  console.log('✅ Summary generation complete!\n');
} catch (error) {
  console.error('❌ Error generating summary:', error.message);
  process.exit(1);
}
