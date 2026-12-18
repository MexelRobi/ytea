#!/usr/bin/env node
/**
 * gen_catalog.js — Build docs/language-catalog.md straight from app.js.
 *
 * - Reads every #Y// compiler rule (text.match(...) and text === '...')
 *   from restructureYToJS(), the expandRefs() built-in expressions and all
 *   Y_LANGUAGE_SUGGESTIONS autocomplete entries.
 * - Builds a runnable example per rule and compiles it with the REAL
 *   restructureYToJS() taken out of app.js, so the catalog can never drift
 *   away from the compiler.
 *
 * Re-run after every syntax change (add_syntax.py does this automatically):
 *     node scripts/gen_catalog.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appPath = path.join(root, 'app.js');
const outPath = path.join(root, 'docs', 'language-catalog.md');
const appSrc = fs.readFileSync(appPath, 'utf8');
const warnings = [];

/* ---------- 1. load the real compiler out of app.js ---------- */
const fnStart = appSrc.indexOf('function restructureYToJS');
const fnEnd = appSrc.indexOf('function compileProject');
if (fnStart < 0 || fnEnd <= fnStart) {
  console.error('gen_catalog: restructureYToJS() not found in app.js');
  process.exit(1);
}
const fnSrc = appSrc.slice(fnStart, fnEnd);
const restructureYToJS = new Function(fnSrc + '\nreturn restructureYToJS;')();

/* ---------- 2. collect rules in source (= runtime) order ---------- */
const lineStarts = [0];
for (let i = 0; i < fnSrc.length; i++) if (fnSrc[i] === '\n') lineStarts.push(i + 1);
const lineOf = (pos) => {
  let lo = 0, hi = lineStarts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lineStarts[mid] <= pos) lo = mid; else hi = mid - 1;
  }
  return lo;
};

const raw = [];
let m;
const matchRe = /const (\w+) = text\.match\((\/(?:\\.|[^\/\\])+\/)\);/g;
while ((m = matchRe.exec(fnSrc))) {
  raw.push({ pos: m.index, kind: 'regex', name: m[1].replace(/Match$/, ''), pattern: m[2].slice(1, -1) });
}
const litRe = /text === '([^']+)'/g;
while ((m = litRe.exec(fnSrc))) {
  raw.push({ pos: m.index, kind: 'literal', name: m[1], pattern: m[1] });
}
const commentPos = fnSrc.indexOf("text.startsWith('//')");
if (commentPos >= 0) raw.push({ pos: commentPos, kind: 'comment', name: 'comment', pattern: '// …' });
raw.sort((a, b) => a.pos - b.pos);

// merge literal aliases that share one source line
// (e.g. text === 'on load' || text === 'when ready' || text === 'when load')
const entries = [];
for (const e of raw) {
  const prev = entries[entries.length - 1];
  if (prev && e.kind === 'literal' && prev.kind === 'literal' && lineOf(e.pos) === lineOf(prev.pos)) {
    prev.aliases.push(e.pattern);
    continue;
  }
  entries.push({ ...e, aliases: e.kind === 'literal' ? [e.pattern] : [] });
}
for (const e of entries) {
  if (e.kind === 'literal') e.name = e.aliases.join(' / ');
}

// body window per entry (up to the next entry on a different line)
entries.forEach((e, idx) => {
  e.line = lineOf(e.pos);
  let end = fnSrc.length;
  for (let j = idx + 1; j < entries.length; j++) {
    if (entries[j].line !== e.line) { end = entries[j].pos; break; }
  }
  const body = fnSrc.slice(e.pos, end);
  e.isBlock = /blockStack\.push\(/.test(body);
  const cm = body.match(/closer:\s*(`[^`]*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/);
  e.closer = cm ? cm[1].replace(/^[`'"]|[`'"]$/g, '') : '';
});

/* ---------- 3. build a runnable example per rule ---------- */
function exampleFromPattern(rawPattern) {
  const src = rawPattern.replace(/^\^/, '').replace(/\$$/, '');
  let out = '';
  const push = (t) => {
    if (!t) return;
    if (t === ' ' && (out === '' || out.endsWith(' '))) return;
    out += t;
  };
  function walk(s) {
    let i = 0;
    while (i < s.length) {
      const rest = s.slice(i);
      let mm;
      if ((mm = rest.match(/^\\s\+/))) { push(' '); i += mm[0].length; continue; }
      if ((mm = rest.match(/^\\s\*/))) { i += mm[0].length; continue; }
      if ((mm = rest.match(/^\\s/))) { push(' '); i += mm[0].length; continue; }
      if ((mm = rest.match(/^\\(.)/))) { push(mm[1]); i += mm[0].length; continue; }
      if (s[i] === '(') {
        let j = i + 1, d = 1;
        while (j < s.length && d > 0) {
          if (s[j] === '(') d++;
          else if (s[j] === ')') d--;
          j++;
        }
        let inner = s.slice(i + 1, j - 1);
        if (inner.startsWith('?:')) inner = inner.slice(2);
        let d2 = 0, branch = '';
        for (const ch of inner) {
          if (ch === '(') d2++;
          else if (ch === ')') d2--;
          else if (ch === '|' && d2 === 0) break;
          branch += ch;
        }
        walk(branch);
        i = j + (s[j] === '?' ? 1 : 0);
        continue;
      }
      if ((mm = rest.match(/^"\[\^"\]\+"/))) { push('"text"'); i += mm[0].length; continue; }
      if ((mm = rest.match(/^'\[\^'\]+'/))) { push("'text'"); i += mm[0].length; continue; }
      if ((mm = rest.match(/^\[(?:\^)?[^\]]*\]\+?/))) {
        const cls = mm[0];
        if (cls === '[^\\s]+') push('value');
        else if (cls.includes('$') || cls.includes('a-z')) push(out.endsWith('@') ? 'id' : 'x');
        else push('value');
        i += mm[0].length;
        continue;
      }
      if ((mm = rest.match(/^\.\+?/))) { push('value'); i += mm[0].length; continue; }
      if ('+*?'.includes(s[i])) { i++; continue; }
      push(s[i]);
      i++;
    }
  }
  walk(src);
  return out.trim();
}

// nicer, still rule-valid examples for well-known rules
const EXAMPLE_FIXUPS = {
  setBg: 'set bg to "#0c100e"',
  setFg: 'set fg to "#f3faf5"',
  setStyle: 'set style color of @box to "red"',
  append: 'append "Hi" to @box',
  prepend: 'prepend "<b>Hi</b>" to @box',
  insertBefore: 'insert "<hr>" before @box',
  insertAfter: 'insert "<hr>" after @box',
  addItem: 'add item "Milk" to @list',
  addOption: 'add option "Choice 1" to @select',
  copyText: 'copy "Hello"',
  setPageTitle: 'set title to "My Page"',
  log: 'log "Hello"',
  say: 'say "Hi!"',
  ask: 'ask "Your name?"',
  warnMsg: 'warn "Careful"',
  errorMsg: 'error "Broken"',
  confirmSay: 'confirm "Really?"',
  varAsk: 'var x = ask "Your name?"',
  varConfirm: 'var x = confirm "Continue?"',
  varRandom: 'var x = random 1 to 10',
  varSplit: 'var x = split "a,b" by ","',
  varReplace: 'var x = replace "old" in "text" with "new"',
  openUrl: 'open "https://example.com"',
  goTo: 'go to "https://example.com"',
  fetchUrl: 'fetch "https://api.example.com"',
  postJson: 'post {"a": 1} to "https://api.example.com"',
  downloadFile: 'download "notes.txt" with "hello"',
  playSound: 'play "sound.mp3"',
  wait: 'wait 1000',
  every: 'every 1000',
  repeat: 'repeat 10',
  forIn: 'for item in list',
  func: 'func name()',
  functionAlias: 'function name()',
  catch: 'catch err',
  once: 'once click @id',
  onKey: 'on key "Enter" @id',
  onKeyGlobal: 'on key "Enter"',
  scrollBy: 'scroll @box by 100 200',
  setAttr: 'set attr href of @link to "https://example.com"',
  removeAttr: 'remove attr href from @link',
  toggleAttr: 'toggle attr disabled on @button',
  varAttr: 'var x = attr href of @link',
  saveLocal: 'save local "key" as x',
  loadLocal: 'var x = load local "key"',
  delLocal: 'delete local "key"',
  saveSession: 'save session "key" as x',
  loadSession: 'var x = load session "key"',
  delSession: 'delete session "key"',
  saveCookie: 'save cookie "key" as x',
  loadCookie: 'var x = load cookie "key"',
  delCookie: 'delete cookie "key"'
};

for (const e of entries) {
  if (e.kind === 'comment') e.example = '// comment';
  else if (e.kind === 'literal') e.example = e.aliases[0];
  else {
    let ex = exampleFromPattern(e.pattern);
    ex = ex.replace(/^on x @/, 'on click @').replace(/^once x @/, 'once click @');
    e.example = EXAMPLE_FIXUPS[e.name] || ex;
    let ok = false;
    try { ok = new RegExp(e.pattern).test(e.example); } catch (_) {}
    if (!ok) {
      warnings.push(`example '${e.example}' does not match rule '${e.name}' (/${e.pattern}/) — using generated one`);
      e.example = ex;
    }
  }
}

// make sure an example is claimed by its own rule first (compiler order)
function firstMatch(ex) {
  for (const e of entries) {
    if (e.kind === 'regex') {
      try { if (new RegExp(e.pattern).test(ex)) return e; } catch (_) {}
    } else if (e.kind === 'literal') {
      if (e.aliases.includes(ex)) return e;
    } else if (e.kind === 'comment') {
      if (ex.startsWith('//')) return e;
    }
  }
  return null;
}
for (const e of entries) {
  const w = firstMatch(e.example);
  if (!w) warnings.push(`no rule matches example '${e.example}' (${e.name})`);
  else if (w !== e) warnings.push(`example '${e.example}' (${e.name}) is claimed by earlier rule '${w.name}'`);
}

/* ---------- 4. autocomplete entries ---------- */
const sugStart = appSrc.indexOf('const Y_LANGUAGE_SUGGESTIONS = [');
const sugEnd = appSrc.indexOf('];', sugStart);
const suggestions = [];
if (sugStart >= 0 && sugEnd > sugStart) {
  const sugRe = /\{\s*label:\s*'((?:[^'\\]|\\.)*)'\s*,\s*insert:\s*'((?:[^'\\]|\\.)*)'\s*,\s*kind:\s*'((?:[^'\\]|\\.)*)'\s*,\s*detail:\s*'((?:[^'\\]|\\.)*)'/g;
  let s;
  const block = appSrc.slice(sugStart, sugEnd);
  while ((s = sugRe.exec(block))) {
    suggestions.push({ label: s[1], insert: s[2], kind: s[3], detail: s[4] });
  }
}
if (suggestions.length < 20) warnings.push(`only ${suggestions.length} autocomplete entries parsed`);

function insertToRegex(insert) {
  let s = insert.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  s = s.replace(/"[^"]*"/g, '"[^"]*"');
  s = s.replace(/'[^']*'/g, "'[^']*'");
  s = s.replace(/@/g, '@[a-zA-Z0-9_-]*');
  s = s.replace(/\bname\b/g, '[a-zA-Z0-9_$-]+');
  s = s.replace(/\b\d+\b/g, '\\d+');
  s = s.replace(/\s\s+/g, '.+?');
  s = s.replace(/\s+/g, '\\s+');
  try { return new RegExp('^' + s); } catch (_) { return null; }
}
for (const sg of suggestions) sg.re = insertToRegex(sg.insert);

function suggestionFor(example) {
  let best = null;
  for (const sg of suggestions) {
    if (!sg.re || !sg.re.test(example)) continue;
    if (!best ||
        sg.insert.length > best.insert.length ||
        (sg.insert.length === best.insert.length && sg.re.source.length > best.re.source.length)) {
      best = sg;
    }
  }
  return best;
}

/* ---------- 5. compile examples with the real compiler ---------- */
function compile(example) {
  let out;
  try {
    out = restructureYToJS(example);
  } catch (err) {
    warnings.push(`compile failed for '${example}': ${err.message}`);
    return '(compile error)';
  }
  const lines = out.split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
  const indents = lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map(l => l.slice(min)).join('\n').trim();
}

// Real runtime closer of a block rule: compile with one indented child line
// and take everything after the child — this evaluates template-literal
// closers (e.g. wait -> `}, 1000);`) exactly like the compiler does.
function realCloser(e) {
  if (!e.isBlock) return '';
  let out;
  try {
    out = restructureYToJS(e.example + '\n  0');
  } catch (_) {
    return e.closer;
  }
  const lines = out.split('\n');
  const ci = lines.findIndex(l => l.trim() === '0;');
  if (ci < 0) return e.closer;
  const closers = lines.slice(ci + 1).filter(l => l.trim());
  if (!closers.length) return e.closer;
  const indents = closers.map(l => l.match(/^ */)[0].length);
  const min = Math.min(...indents);
  return closers.map(l => l.slice(min)).join('\n');
}
for (const e of entries) e.realCloser = realCloser(e);

/* ---------- 6. categories ---------- */
const CATEGORIES = [
  ['Comments', /^\/\//],
  ['Storage', /^(?:var \S+ = )?(?:save|load|delete) (?:local|session|cookie) /],
  ['Events', /^(?:on |once |when )/],
  ['Conditions', /^(?:if |else)/],
  ['Loops & timing', /^(?:repeat |for |each |while |until |forever|every |wait )/],
  ['Functions & flow', /^(?:func |function |return|stop|skip|try|catch )/],
  ['Output & dialogs', /^(?:(?:var \S+ = )?(?:log|say|ask|warn|error|confirm|copy) |print|clear console)/],
  ['Navigation & browser', /^(?:open |go to|go back|reload|scroll |fullscreen|exit fullscreen|download |fetch |post |play |set title)/],
  ['DOM – visibility & focus', /^(?:show |hide |toggle @|focus |clear @|enable |disable |select |remove @|center |check |uncheck |submit )/],
  ['DOM – attributes', /^(?:set attr|remove attr|toggle attr|var \S+ = attr)/],
  ['DOM – classes', /^(?:add class|remove class|toggle class|set class)/],
  ['DOM – content', /^(?:set (?:text|value|html|placeholder|src|href|id|min|max|step) |append |prepend |insert |add item|add option|var \S+ = (?:text|value|html) of )/],
  ['DOM – style', /^(?:set (?:bg|fg|color|width|height|opacity|radius|font size|style) |rotate )/],
  ['Lists & strings', /^(?:var \S+ = (?:count|length|first|last|random item|upper|lower|trim|split|replace))/],
  ['Math & time', /^(?:var \S+ = (?:round|floor|ceil|abs|random|timestamp|time string|date string))/],
  ['Variables & values', /^var /],
  ['Misc', /./]
];

const byCat = new Map();
for (const e of entries) {
  const hit = CATEGORIES.find(([, re]) => re.test(e.example));
  const cat = hit ? hit[0] : 'Misc';
  if (!byCat.has(cat)) byCat.set(cat, []);
  byCat.get(cat).push(e);
}

/* ---------- 7. built-in expressions (expandRefs) ---------- */
const builtinRows = [];
const erStart = fnSrc.indexOf('const expandRefs');
const erEnd = fnSrc.indexOf('const quoteOf');
if (erStart >= 0 && erEnd > erStart) {
  const erSrc = fnSrc.slice(erStart, erEnd);
  const erRe = /\.replace\((\/(?:\\.|[^\/\\])+\/g?),\s*([\s\S]*?)\)(?=\s*(?:\.replace|;))/g;
  let b;
  while ((b = erRe.exec(erSrc))) {
    const pattern = b[1].replace(/^\/|\/g?$/g, '');
    const repl = b[2].replace(/\s+/g, ' ').trim();
    builtinRows.push([pattern, repl]);
  }
}

/* ---------- 8. write the markdown ---------- */
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/`/g, "'").replace(/\n/g, '<br>');

let md = '';
md += '# ytea Language Catalog\n\n';
md += '> **Auto-generated** from `app.js` by `scripts/gen_catalog.js` — do not edit by hand.\n';
md += '> After a syntax change run `node scripts/gen_catalog.js` (`add_syntax.py` does this automatically).\n\n';
md += `**${entries.length} \`#Y//\` rules · ${suggestions.length} autocomplete entries**\n\n`;
md += 'The "Compiles to" and "Block closer" columns are produced by the real `restructureYToJS()` taken from `app.js`, so they always match the compiler.\n\n';
md += '## `#Y//` rules\n\n';

for (const [cat] of CATEGORIES) {
  const list = byCat.get(cat);
  if (!list || !list.length) continue;
  md += `### ${cat}\n\n`;
  md += '| ytea | Compiles to | Block closer | Autocomplete |\n';
  md += '|---|---|---|---|\n';
  for (const e of list) {
    const js = cell(compile(e.example));
    const closer = e.isBlock ? '`' + cell(e.realCloser || e.closer || '(block)') + '`' : '—';
    const sg = suggestionFor(e.example);
    const ac = sg ? '`' + cell(sg.label) + '` — ' + cell(sg.detail) : '—';
    md += '| `' + cell(e.example) + '` | `' + js + '` | ' + closer + ' | ' + ac + ' |\n';
  }
  md += '\n';
}

if (builtinRows.length) {
  md += '## Built-in expressions (usable inside any `#Y//` line)\n\n';
  md += '| ytea | Compiles to |\n|---|---|\n';
  for (const [p, r] of builtinRows) {
    md += '| `' + cell(p) + '` | `' + cell(r) + '` |\n';
  }
  md += '\n';
}

md += '## `#UI//`\n\n';
md += 'The UI dialect is tag-based (HTML tags, attributes and `.property(value)` CSS modifiers) and has no per-rule table in `app.js` — see [ui-language.md](ui-language.md) for the full reference.\n';

fs.writeFileSync(outPath, md);
console.log(`Wrote docs/language-catalog.md (${entries.length} rules, ${suggestions.length} suggestions, ${builtinRows.length} built-ins)`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log('  - ' + w);
}
