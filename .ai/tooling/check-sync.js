/**
 * Verify generated AI config files match .ai/ sources. Exits 1 if out of sync.
 * Run: node .ai/tooling/check-sync.js
 */

const fs = require('fs');
const path = require('path');

const {
  buildGeneratedContent,
  getPaths,
  COPILOT_INSTRUCTIONS_KEY,
  normalizeEol,
} = require('./sync.js');

function readExisting(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    if (e && e.code === 'ENOENT') return null;
    throw e;
  }
}

function extractCopilotText(settingsJson) {
  const val = settingsJson[COPILOT_INSTRUCTIONS_KEY];
  if (!Array.isArray(val) || val.length === 0) return null;
  const first = val[0];
  if (first && typeof first.text === 'string') return first.text;
  return null;
}

function main() {
  const projectRoot = path.resolve(__dirname, '..', '..');
  const p = getPaths(projectRoot);
  const { cursorrules, claudeMd, copilotInstructionsText } = buildGeneratedContent(projectRoot);

  const errors = [];

  const cur = readExisting(p.cursorrules);
  if (cur === null) errors.push(`missing file: ${p.cursorrules}`);
  else if (normalizeEol(cur) !== normalizeEol(cursorrules))
    errors.push(`out of sync: ${p.cursorrules}`);

  const cl = readExisting(p.claudeMd);
  if (cl === null) errors.push(`missing file: ${p.claudeMd}`);
  else if (normalizeEol(cl) !== normalizeEol(claudeMd)) errors.push(`out of sync: ${p.claudeMd}`);

  const setRaw = readExisting(p.vscodeSettings);
  if (setRaw === null) {
    errors.push(`missing file: ${p.vscodeSettings}`);
  } else {
    let parsed;
    try {
      parsed = JSON.parse(setRaw);
    } catch (e) {
      errors.push(`invalid JSON: ${p.vscodeSettings}: ${e.message}`);
      parsed = null;
    }
    if (parsed) {
      const existingText = extractCopilotText(parsed);
      if (existingText === null) {
        errors.push(
          `missing or invalid ${COPILOT_INSTRUCTIONS_KEY} (expected array with first item { "text": "..." }) in ${p.vscodeSettings}`
        );
      } else if (normalizeEol(existingText) !== normalizeEol(copilotInstructionsText)) {
        errors.push(`out of sync: ${p.vscodeSettings} (${COPILOT_INSTRUCTIONS_KEY})`);
      }
    }
  }

  if (errors.length) {
    console.error('[ai-check] Generated files are not in sync with .ai/ sources:');
    for (const e of errors) console.error(`  - ${e}`);
    console.error('[ai-check] Run: npm run ai:sync');
    process.exit(1);
  }

  console.log('[ai-check] OK — .cursorrules, CLAUDE.md, and Copilot instructions match .ai/ sources.');
}

main();
