// Standalone dataset validator — runs in CI on every push and pull request.
//
// Zero coupling to the main ModelRadar repo: it re-states the schema rules so
// a community contributor's PR is checked automatically before review.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const PROVIDERS = [
  'openai', 'anthropic', 'google', 'meta',
  'mistral', 'xai', 'cohere', 'amazon', 'deepseek',
];
const STATUS = ['active', 'deprecated', 'retired'];
const EVENT_TYPES = [
  'model_launched', 'deprecation_announced', 'retirement',
  'price_change', 'rate_limit_change', 'capability_change',
];
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const err = (m) => errors.push(m);

function loadYaml(file) {
  try {
    return parse(readFileSync(file, 'utf8'));
  } catch (e) {
    err(`${file}: YAML parse error — ${e.message}`);
    return null;
  }
}

// --- models.yaml ---
const models = loadYaml('models.yaml')?.models;
if (!Array.isArray(models)) {
  err('models.yaml: missing a top-level `models:` list');
} else {
  const ids = new Set();
  for (const [i, m] of models.entries()) {
    const at = `models.yaml model #${i + 1}${m && m.id ? ` (${m.id})` : ''}`;
    if (!m || typeof m !== 'object') {
      err(`${at}: not an object`);
      continue;
    }
    for (const f of ['id', 'provider', 'name', 'status', 'source_url']) {
      if (m[f] == null || m[f] === '') err(`${at}: missing required field \`${f}\``);
    }
    if (m.id) {
      if (ids.has(m.id)) err(`${at}: duplicate id`);
      ids.add(m.id);
    }
    if (m.provider && !PROVIDERS.includes(m.provider)) {
      err(`${at}: unknown provider "${m.provider}"`);
    }
    if (m.status && !STATUS.includes(m.status)) {
      err(`${at}: invalid status "${m.status}"`);
    }
    for (const d of ['released_on', 'deprecated_on', 'retires_on']) {
      if (m[d] != null && !ISO.test(m[d])) err(`${at}: \`${d}\` must be a YYYY-MM-DD date`);
    }
    if (m.source_url && !/^https?:\/\//.test(m.source_url)) {
      err(`${at}: \`source_url\` must be an http(s) URL`);
    }
    const dates = ['released_on', 'deprecated_on', 'retires_on']
      .map((d) => m[d])
      .filter(Boolean);
    for (let j = 1; j < dates.length; j += 1) {
      if (dates[j] < dates[j - 1]) err(`${at}: lifecycle dates are out of chronological order`);
    }
  }
  for (const [i, m] of models.entries()) {
    if (m && m.successor && !ids.has(m.successor)) {
      err(`models.yaml model #${i + 1} (${m.id}): successor "${m.successor}" is not a known id`);
    }
  }
}

// --- events.yaml ---
const events = loadYaml('events.yaml')?.events;
if (events != null && !Array.isArray(events)) {
  err('events.yaml: `events:` must be a list');
} else if (Array.isArray(events)) {
  for (const [i, e] of events.entries()) {
    const at = `events.yaml event #${i + 1}${e && e.id ? ` (${e.id})` : ''}`;
    if (!e || typeof e !== 'object') {
      err(`${at}: not an object`);
      continue;
    }
    for (const f of ['id', 'date', 'type', 'provider', 'summary', 'source_url']) {
      if (e[f] == null || e[f] === '') err(`${at}: missing required field \`${f}\``);
    }
    if (e.date && !ISO.test(e.date)) err(`${at}: \`date\` must be a YYYY-MM-DD date`);
    if (e.type && !EVENT_TYPES.includes(e.type)) err(`${at}: invalid type "${e.type}"`);
    if (e.provider && !PROVIDERS.includes(e.provider)) {
      err(`${at}: unknown provider "${e.provider}"`);
    }
  }
}

if (errors.length) {
  console.error(`✖ ${errors.length} validation error(s):\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `✓ Dataset valid — ${models?.length ?? 0} models, ${events?.length ?? 0} events.`,
);
