#!/usr/bin/env node
/**
 * AI Governance Framework — CLI Initializer
 *
 * Injects the .ai/ knowledge base into a target project via interactive prompts.
 * Pure Node.js (readline, fs, path). No external dependencies.
 *
 * Usage:
 *   node init.js --target /path/to/project
 *   node init.js                             # uses cwd
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const TOOLING_DIR = __dirname;
const TEMPLATES_DIR = path.join(TOOLING_DIR, 'templates');
const PRESETS_DIR = path.join(TOOLING_DIR, 'presets');

// ================================================================
// Readline helpers
// ================================================================

function createRl() {
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));
}

async function askChoice(rl, question, options) {
  console.log(`\n${question}`);
  for (let i = 0; i < options.length; i++) {
    console.log(`  [${i + 1}] ${options[i].label}`);
  }
  const raw = await ask(rl, `请选择 (1-${options.length}): `);
  const idx = parseInt(raw, 10) - 1;
  if (idx < 0 || idx >= options.length) {
    console.log('  无效选择，使用默认值 [1]');
    return options[0];
  }
  return options[idx];
}

async function askMultiChoice(rl, question, options) {
  console.log(`\n${question}`);
  for (let i = 0; i < options.length; i++) {
    const mark = options[i].default ? 'x' : ' ';
    console.log(`  [${i + 1}] [${mark}] ${options[i].label}`);
  }
  const raw = await ask(rl, `请选择 (逗号分隔，如 1,2,3): `);
  if (!raw) return options.filter((o) => o.default);
  const indices = raw.split(',').map((s) => parseInt(s.trim(), 10) - 1);
  return indices
    .filter((i) => i >= 0 && i < options.length)
    .map((i) => options[i]);
}

// ================================================================
// Template engine (simple {{var}} replacement)
// ================================================================

function fillTemplate(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (key in vars) return vars[key];
    return `{{${key}}}`;
  });
}

// ================================================================
// File operations
// ================================================================

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content.replace(/\r\n/g, '\n'), 'utf8');
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function readTemplate(name) {
  const fp = path.join(TEMPLATES_DIR, name);
  if (!fs.existsSync(fp)) {
    console.warn(`  [warn] 模板不存在: ${name}`);
    return null;
  }
  return fs.readFileSync(fp, 'utf8');
}

function loadPreset(name) {
  const fp = path.join(PRESETS_DIR, name);
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function listPresets() {
  return fs
    .readdirSync(PRESETS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const data = loadPreset(f);
      return { file: f, name: data.name, description: data.description };
    });
}

// ================================================================
// Build template variables from answers + preset
// ================================================================

function buildVars(answers, preset) {
  const forbiddenTable = (preset.forbiddenDeps || [])
    .map((d) => `| ${d.name} | ${d.replacement} | ${d.reason} |`)
    .join('\n');

  const versionTable = (preset.versionLock || [])
    .map((v) => `| ${v.name} | ${v.version} | ${v.note || ''} |`)
    .join('\n');

  return {
    projectName: answers.projectName,
    projectDescription: answers.description,
    techStack: preset.techStack || answers.techStack || '',
    techStackDetail: `- ${(preset.techStack || '').replace(/ \/ /g, '\n- ')}`,
    repoStructure: preset.repoStructure || '',
    repoStructureTree: preset.repoStructureTree || '',
    currentPhase: answers.currentPhase || '项目初始化中',
    depRuleDescription: '包之间严格单向依赖，禁止循环',
    fifthRule: answers.fifthRule || '新代码遵循团队统一的技术栈约束',
    lang: preset.lang || 'typescript',
    teamDomain1: '核心域',
    teamOwner1: '待填写',
    teamPath1: 'src/',
    dependencyDiagram: '请根据项目实际结构填写依赖方向图',
    dependencyTable: '| (请填写) | (请填写) | (请填写) |',
    moduleRules: '- 模块间通过 Service 层接口通信，禁止直接 import 其他模块的内部文件\n- 共享类型通过共享包传递',
    forbiddenDepsTable: forbiddenTable || '| (请填写) | (请填写) | (请填写) |',
    versionLockTable: versionTable || '| (请填写) | (请填写) | (请填写) |',
    runtimeConstraints: '- 请根据项目实际情况定义运行时约束（如 bundle size、API 响应时间等）',
  };
}

// ================================================================
// Build sync.config.js content
// ================================================================

function buildSyncConfig(preset, answers) {
  const outputs = {
    cursorrules: answers.tools.includes('cursor'),
    cursorScopedRules: answers.tools.includes('cursor'),
    claudeMd: answers.tools.includes('claude'),
    copilot: answers.tools.includes('copilot'),
  };

  const scopedRulesStr = JSON.stringify(preset.scopedRules || [], null, 2)
    .replace(/^/gm, '  ')
    .trim();

  const testTitles = JSON.stringify(preset.testingSectionTitles || { testing: '测试', naming: '命名' });

  return `/** @type {import('./sync')} */
module.exports = {
  scopedRules: ${scopedRulesStr},
  testingSectionTitles: ${testTitles},
  outputs: ${JSON.stringify(outputs, null, 4)},
};
`;
}

// ================================================================
// Core: write all files to target
// ================================================================

function generateProject(targetRoot, answers, preset) {
  const vars = buildVars(answers, preset);
  const aiDir = path.join(targetRoot, '.ai');
  const written = [];

  const writeFromTemplate = (tmplName, destRelPath) => {
    const tmpl = readTemplate(tmplName);
    if (!tmpl) return;
    const dest = path.join(aiDir, destRelPath);
    writeFile(dest, fillTemplate(tmpl, vars));
    written.push(dest);
  };

  writeFromTemplate('MAP.md.tmpl', 'MAP.md');
  writeFromTemplate('CONTEXT.md.tmpl', 'CONTEXT.md');
  writeFromTemplate('CONVENTIONS.md.tmpl', 'CONVENTIONS.md');
  writeFromTemplate('rules/global.md.tmpl', 'rules/global.md');

  const frontendSrc = `rules/${preset.frontendRule}`;
  const frontendTmpl = readTemplate(frontendSrc);
  if (frontendTmpl) {
    writeFile(path.join(aiDir, 'rules', 'frontend.md'), frontendTmpl);
    written.push(path.join(aiDir, 'rules', 'frontend.md'));
  }

  const backendSrc = `rules/${preset.backendRule}`;
  const backendTmpl = readTemplate(backendSrc);
  if (backendTmpl) {
    writeFile(path.join(aiDir, 'rules', 'backend.md'), backendTmpl);
    written.push(path.join(aiDir, 'rules', 'backend.md'));
  }

  const sharedTmpl = readTemplate('rules/shared.md.tmpl');
  if (sharedTmpl) {
    writeFile(path.join(aiDir, 'rules', 'shared.md'), fillTemplate(sharedTmpl, vars));
    written.push(path.join(aiDir, 'rules', 'shared.md'));
  }

  writeFromTemplate('guardrails/dependency-graph.md.tmpl', 'guardrails/dependency-graph.md');
  writeFromTemplate('guardrails/tech-constraints.md.tmpl', 'guardrails/tech-constraints.md');

  writeFromTemplate('catalog/components.md.tmpl', 'catalog/components.md');
  writeFromTemplate('catalog/hooks.md.tmpl', 'catalog/hooks.md');
  writeFromTemplate('catalog/utils.md.tmpl', 'catalog/utils.md');
  writeFromTemplate('catalog/patterns.md.tmpl', 'catalog/patterns.md');

  const adrTmpl = readTemplate('adr/_template.md');
  if (adrTmpl) {
    writeFile(path.join(aiDir, 'adr', '_template.md'), adrTmpl);
    written.push(path.join(aiDir, 'adr', '_template.md'));
  }

  writeFile(path.join(aiDir, 'GLOSSARY.md'), '# 业务术语表\n\n| 术语 | 英文 | 说明 |\n|------|------|------|\n| (请填写) | (请填写) | (请填写) |\n');
  written.push(path.join(aiDir, 'GLOSSARY.md'));

  copyFile(path.join(TOOLING_DIR, 'sync.js'), path.join(aiDir, 'tooling', 'sync.js'));
  written.push(path.join(aiDir, 'tooling', 'sync.js'));

  copyFile(path.join(TOOLING_DIR, 'check-sync.js'), path.join(aiDir, 'tooling', 'check-sync.js'));
  written.push(path.join(aiDir, 'tooling', 'check-sync.js'));

  const syncConfig = buildSyncConfig(preset, answers);
  writeFile(path.join(aiDir, 'sync.config.js'), syncConfig);
  written.push(path.join(aiDir, 'sync.config.js'));

  if (answers.includeCI) {
    const ciTmpl = readTemplate('github/ai-rules-check.yml.tmpl');
    if (ciTmpl) {
      const ciDest = path.join(targetRoot, '.github', 'workflows', 'ai-rules-check.yml');
      writeFile(ciDest, ciTmpl);
      written.push(ciDest);
    }

    const prTmpl = readTemplate('github/PULL_REQUEST_TEMPLATE.md');
    if (prTmpl) {
      const prDest = path.join(targetRoot, '.github', 'PULL_REQUEST_TEMPLATE.md');
      writeFile(prDest, prTmpl);
      written.push(prDest);
    }
  }

  return written;
}

// ================================================================
// Run initial sync
// ================================================================

function runInitialSync(targetRoot) {
  const syncPath = path.join(targetRoot, '.ai', 'tooling', 'sync.js');
  if (!fs.existsSync(syncPath)) {
    console.warn('[init] sync.js 未找到，跳过初始生成');
    return [];
  }
  try {
    delete require.cache[require.resolve(syncPath)];
    const { syncProject } = require(syncPath);
    const { written } = syncProject(targetRoot);
    return written;
  } catch (e) {
    console.warn(`[init] 初始 sync 出错: ${e.message}`);
    return [];
  }
}

// ================================================================
// Main
// ================================================================

async function main() {
  const args = process.argv.slice(2);
  let targetRoot = process.cwd();
  const targetIdx = args.indexOf('--target');
  if (targetIdx !== -1 && args[targetIdx + 1]) {
    targetRoot = path.resolve(args[targetIdx + 1]);
  }

  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   AI Governance Framework — 初始化向导        ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(`\n目标目录: ${targetRoot}`);

  const aiDir = path.join(targetRoot, '.ai');
  if (fs.existsSync(aiDir)) {
    console.log('\n⚠️  目标目录已存在 .ai/ 文件夹。');
    console.log('   继续操作将覆盖已有文件。');
  }

  const rl = createRl();

  try {
    const projectName = await ask(rl, '\n1. 项目名称: ');
    if (!projectName) {
      console.log('项目名称不能为空，退出。');
      return;
    }

    const description = await ask(rl, '2. 一句话描述: ');

    const presets = listPresets();
    const presetChoice = await askChoice(rl, '3. 技术栈预设:', presets.map((p) => ({
      label: `${p.name} — ${p.description}`,
      value: p.file,
    })));
    const preset = loadPreset(presetChoice.value);

    const defaultDirs = preset.repoStructureTree ? '(使用预设默认值，按回车跳过)' : '';
    const customDirs = await ask(rl, `4. 仓库主要目录 (逗号分隔) ${defaultDirs}: `);
    if (customDirs) {
      const dirs = customDirs.split(',').map((d) => d.trim()).filter(Boolean);
      preset.repoStructureTree = dirs.map((d) => `├── ${d}`).join('\n');
    }

    const toolOptions = [
      { label: 'Cursor', value: 'cursor', default: true },
      { label: 'Claude Code', value: 'claude', default: true },
      { label: 'GitHub Copilot', value: 'copilot', default: false },
    ];
    const selectedTools = await askMultiChoice(rl, '5. AI 工具 (选择你使用的):', toolOptions);
    const tools = selectedTools.map((t) => t.value);

    const currentPhase = await ask(rl, '6. 当前项目阶段 (如 "v1.0 开发中"，可选): ');

    const ciChoice = await askChoice(rl, '7. 是否包含 CI 配置 (GitHub Actions)?', [
      { label: '是', value: true },
      { label: '否', value: false },
    ]);

    const answers = {
      projectName,
      description,
      tools,
      currentPhase: currentPhase || '项目进行中',
      includeCI: ciChoice.value,
    };

    console.log('\n────────────────────────────────');
    console.log('正在生成文件...\n');

    const written = generateProject(targetRoot, answers, preset);
    console.log(`[init] 生成了 ${written.length} 个知识库文件:`);
    for (const f of written) {
      console.log(`  ✓ ${path.relative(targetRoot, f)}`);
    }

    console.log('\n正在运行初始 sync...\n');
    const syncWritten = runInitialSync(targetRoot);
    if (syncWritten.length > 0) {
      console.log(`[sync] 生成了 ${syncWritten.length} 个 AI 工具配置:`);
      for (const f of syncWritten) {
        console.log(`  ✓ ${path.relative(targetRoot, f)}`);
      }
    }

    console.log('\n════════════════════════════════');
    console.log('✅ 初始化完成！\n');
    console.log('后续步骤:');
    console.log('  1. 编辑 .ai/ 下的文件，填入项目实际信息');
    console.log('  2. 运行 node .ai/tooling/sync.js 重新生成配置');
    console.log('  3. 将生成的文件提交到版本控制');
    console.log('  4. 参考 docs/integration-guide.md 了解更多定制选项');
    console.log('');
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main().catch((e) => {
    console.error('[init] 发生错误:', e.message);
    process.exit(1);
  });
}

module.exports = { generateProject, buildSyncConfig, fillTemplate, buildVars };
