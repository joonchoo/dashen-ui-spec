/**
 * 大神 App UI 设计规范 — 本地编辑服务
 *
 * 职责：
 *   1. 提供 ds-spec.html 可视化编辑页面
 *   2. /api/save — 将编辑的设计参数写入 references/*.md + SKILL.md
 *   3. /api/changelog — 追加 / 读取变更日志
 *
 * 启动：npm start | npm run dev（Node 18+ 自动重载）
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

// ─── 路径常量 ────────────────────────────────────────────────
const PORT           = 3200;
const SKILL_DIR      = path.join(__dirname, '.codemaker', 'skills', 'dashen-ui-spec');
const REFS_DIR       = path.join(SKILL_DIR, 'references');
const CHANGELOG_FILE = path.join(SKILL_DIR, 'changelog.json');
const SKILL_MD_FILE  = path.join(SKILL_DIR, 'SKILL.md');

// ─── 通用响应头 ─────────────────────────────────────────────
const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const JSON_HDR = { 'Content-Type': 'application/json; charset=utf-8' };
const HTML_HDR = { 'Content-Type': 'text/html; charset=utf-8' };

/** 读取请求 body（Promise 化） */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString()));
    req.on('error', reject);
  });
}
/** JSON 成功响应 */
function jsonOk(res, data) {
  res.writeHead(200, { ...CORS_HEADERS, ...JSON_HDR });
  res.end(JSON.stringify(data));
}
/** JSON 错误响应 */
function jsonErr(res, status, message) {
  res.writeHead(status, { ...CORS_HEADERS, ...JSON_HDR });
  res.end(JSON.stringify({ success: false, error: message }));
}

// ===== 生成 SKILL.md（AI 助手读取的核心规范文件 — 符合 skills.sh 规范） =====
function genSkillMd(payload) {
  const typo = payload.typography || {};
  const colors = payload.colors || {};
  const spacing = payload.spacing || {};

  let md = `---
name: dashen-ui-spec
description: This skill should be used when the user asks to "generate UI code following Dashen App design spec", "create a page matching Dashen style", "apply Dashen typography tokens", "use Dashen color palette", "implement Dashen spacing rules", or mentions 大神 App design tokens (T1/T2/T3 font scale, PingFang SC, MiSans, 无限红 brand color, background levels). Provides the complete UI design specification for the Dashen (大神) App, including typography, colors, spacing, and component sizing.
version: 1.5.0
---

# 大神 App UI 设计规范

This skill provides the official UI design specification for the Dashen (大神) App. Apply these rules when generating any UI component, page layout, or frontend code that must match the Dashen visual style.

## Core Design Tokens (Quick Reference)

### Typography

Use **PingFang SC** as the primary typeface for Chinese content. Use **MiSans / MiSans VF** for numeric emphasis and gaming-style headings.

| Token | Size | Weight | Line Height | Use Case |
|-------|------|--------|-------------|----------|
`;

  // 取每个级别的代表性 token（最多各取2个，保持精简）
  const topTokens = [
    ...((typo.t1 || []).slice(0, 2)),
    ...((typo.t2 || []).filter(r => r.token && r.token.includes('14')).slice(0, 2)),
    ...((typo.t3 || []).slice(0, 2))
  ];
  for (const r of topTokens) {
    const weight = (r.style || '').replace(/\(\d+\)/, '').trim();
    const weightNum = (r.style || '').match(/\((\d+)\)/) ? r.style.match(/\((\d+)\)/)[1] : '';
    md += '| ' + r.token + ' | ' + r.size + ' | ' + weight + '(' + weightNum + ') | ' + r.lineHeight + ' | — |\n';
  }

  md += '\nFor the complete token list including MiSans variants, consult `references/typography.md`.\n\n';

  // 颜色 — 仅核心 token
  md += '### Colors\n\n| Token | Value | Use Case |\n|-------|-------|----------|\n';
  const topTextColors = (colors.textColors || []).slice(0, 2);
  for (const r of topTextColors) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }
  for (const r of (colors.brandColors || [])) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }
  for (const r of (colors.bgColors || [])) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }
  const topDividers = (colors.dividerColors || []).slice(0, 1);
  for (const r of topDividers) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  md += '\nFor the full color palette including gradients, overlay, and legacy tokens, consult `references/colors.md`.\n\n';

  // 间距 — 仅核心值
  md += '### Spacing & Layout\n\n| Property | Value |\n|----------|-------|\n';
  for (const r of (spacing.pageSpacing || []).slice(0, 4)) {
    md += '| ' + r.position + ' | `' + r.value + '` |\n';
  }
  for (const r of (spacing.elementSpacing || []).slice(0, 1)) {
    md += '| ' + r.scene + ' | `' + r.value + '` |\n';
  }

  md += '\nFor detailed component sizing and layout examples, consult `references/spacing.md`.\n\n';

  // 代码生成规范
  md += `## Code Generation Rules

When generating frontend code, follow these rules:

1. **CSS Variables** — Define all design tokens as CSS custom properties under \`:root\`. Refer to the full variable set in \`references/colors.md\`.
2. **Font stack** — Set \`font-family: "PingFang SC", -apple-system, sans-serif\` as default; use \`"MiSans", "PingFang SC", sans-serif\` for numeric / gaming headings.
3. **Color strictness** — Only use token-defined color values. Never introduce ad-hoc colors.
4. **Spacing base unit** — Treat \`9px\` as the base unit; module spacing should be multiples of this value.
5. **Border radius** — Cards use \`12px\`; small tags use \`6–8px\`.
6. **Font weight mapping** — Headings → Medium(500); body → Regular(400); special emphasis → Semibold(600) / Bold(700) with MiSans.

## Additional Resources

### Reference Files

For detailed specifications and examples, consult:

- **\`references/typography.md\`** — Complete T1/T2/T3 token list, MiSans special tokens, CSS class examples
- **\`references/colors.md\`** — Full color palette (text, brand, background, divider, overlay, gradients), CSS variable definitions
- **\`references/spacing.md\`** — Component sizing (navbar, tab bar, card dimensions), element spacing, border-radius rules, layout code examples
`;

  return md;
}

function genTypo(d) {
  let m = '# 大神 App 字体规范（详细）\n\n## 字体族\n\n| 字体名称 | 使用场景 |\n|---------|---------|\n';
  for (const r of d.fontFamily) m += '| ' + r.name + ' | ' + r.usage + ' |\n';
  m += '\n## Token 完整列表\n';
  [['t1','T1 级（大字）'],['t2','T2 级（中字）'],['t3','T3 级（小字）']].forEach(([k,t]) => {
    if (!d[k] || !d[k].length) return;
    m += '\n### ' + t + '\n| Token | family | size | style | lineHeight |\n|-------|--------|------|-------|------------|\n';
    for (const r of d[k]) m += '| ' + r.token + ' | ' + r.family + ' | ' + r.size + ' | ' + r.style + ' | ' + r.lineHeight + ' |\n';
  });
  if (d.misans && d.misans.length) {
    m += '\n### MiSans 特殊场景\n| 用途 | family | size | style | lineHeight |\n|------|--------|------|-------|------------|\n';
    for (const r of d.misans) m += '| ' + r.usage + ' | ' + r.family + ' | ' + r.size + ' | ' + r.style + ' | ' + r.lineHeight + ' |\n';
  }
  m += '\n## CSS 实现示例\n\n```css\n.text-t1-medium { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 16px; font-weight: 500; line-height: 24px; }\n.text-t2-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 14px; font-weight: 400; line-height: 22px; }\n.text-t3-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 12px; font-weight: 400; line-height: 16px; }\n.text-misans-bold { font-family: "MiSans", "PingFang SC", sans-serif; font-size: 18px; font-weight: 700; line-height: 24px; }\n```\n';
  return m;
}

function genColors(d) {
  let m = '# 大神 App 颜色规范（详细）\n\n## 文字色系\n\n| Token | 色值 | 透明度 | 用途 |\n|-------|------|--------|------|\n';
  for (const r of (d.textColors||[])) m += '| ' + r.token + ' | `' + r.value + '` | ' + (r.opacity||'100%') + ' | ' + r.usage + ' |\n';
  m += '\n## 品牌色系\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (d.brandColors||[])) m += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  m += '\n## 背景色系\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (d.bgColors||[])) m += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  m += '\n## 分割线色系\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (d.dividerColors||[])) m += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  m += '\n## 蒙层色系\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (d.overlayColors||[])) m += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  m += '\n## 功能色（非 Token，实际使用）\n\n| 色值 | 用途 |\n|------|------|\n';
  for (const r of (d.funcColors||[])) m += '| `' + r.value + '` | ' + r.usage + ' |\n';
  m += '\n## 渐变色（常见场景）\n\n| 场景 | 渐变值 |\n|------|--------|\n';
  for (const r of (d.gradients||[])) m += '| ' + r.scene + ' | `' + r.value + '` |\n';
  m += '\n## CSS 变量完整定义\n\n```css\n:root {\n  --color-text-title: #000000;\n  --color-text-title-old: #17171B;\n  --color-text-secondary: rgba(60,60,67,0.6);\n  --color-text-hint: rgba(60,61,67,0.3);\n  --color-text-weak: rgba(60,60,67,0.18);\n  --color-text-white: #FFFFFF;\n  --color-text-white-60: rgba(255,255,255,0.6);\n  --color-brand-red: #FA4A4A;\n  --color-bg-primary: #FFFFFF;\n  --color-bg-secondary: #F8F8FA;\n  --color-bg-tertiary: #ECEDF2;\n  --color-divider: rgba(0,0,0,0.08);\n  --color-divider-strong: rgba(0,0,0,0.12);\n  --color-overlay: rgba(0,0,0,0.5);\n}\n```\n';
  return m;
}

function genSpacing(d) {
  let m = '# 大神 App 间距规范（详细）\n\n## 页面级间距\n\n| 位置 | 值 | 说明 |\n|------|----|------|\n';
  for (const r of (d.pageSpacing||[])) m += '| ' + r.position + ' | `' + r.value + '` | ' + r.desc + ' |\n';
  m += '\n## 组件尺寸\n\n| 组件 | 尺寸 | 备注 |\n|------|------|------|\n';
  for (const r of (d.componentSize||[])) m += '| ' + r.component + ' | ' + r.size + ' | ' + r.note + ' |\n';
  m += '\n## 元素间距\n\n| 场景 | 间距 |\n|------|------|\n';
  for (const r of (d.elementSpacing||[])) m += '| ' + r.scene + ' | `' + r.value + '` |\n';
  m += '\n## 圆角规范\n\n| 场景 | 圆角值 |\n|------|--------|\n';
  for (const r of (d.borderRadius||[])) m += '| ' + r.scene + ' | `' + r.value + '` |\n';
  m += '\n## 布局示例（双列瀑布流）\n\n```css\n.feed-container { padding: 0 9px; display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }\n.feed-card { border-radius: 12px; overflow: hidden; background: var(--color-bg-primary); }\n.feed-card-content { padding: 6px; }\n```\n';
  m += '\n## 导航栏布局示例\n\n```css\n.nav-bar { height: 44px; display: flex; align-items: center; padding: 0 16px; border-bottom: 0.5px solid rgba(0,0,0,0.08); }\n.nav-tabs { display: flex; gap: 8px; align-items: center; }\n.filter-tabs { display: flex; gap: 21px; padding: 10px 9px; height: 44px; align-items: center; }\n```\n';
  return m;
}

// ═══════════════════════════════════════════════════════════════
//  路由处理函数
// ═══════════════════════════════════════════════════════════════

function serveEditorPage(_req, res) {
  fs.readFile(path.join(SKILL_DIR, 'ds-spec.html'), (err, data) => {
    if (err) { res.writeHead(500, CORS_HEADERS); res.end('Internal Server Error'); return; }
    res.writeHead(200, { ...CORS_HEADERS, ...HTML_HDR });
    res.end(data);
  });
}

function handleReadRefs(_req, res) {
  try {
    const typography = fs.readFileSync(path.join(REFS_DIR, 'typography.md'), 'utf-8');
    const colors     = fs.readFileSync(path.join(REFS_DIR, 'colors.md'), 'utf-8');
    const spacing    = fs.readFileSync(path.join(REFS_DIR, 'spacing.md'), 'utf-8');
    jsonOk(res, { typography, colors, spacing });
  } catch (err) {
    jsonErr(res, 500, err.message);
  }
}

async function handleSave(req, res) {
  try {
    const body    = await readBody(req);
    const payload = JSON.parse(body);
    const results = {};

    // 1. 更新 references/*.md
    if (payload.typography) {
      fs.writeFileSync(path.join(REFS_DIR, 'typography.md'), genTypo(payload.typography), 'utf-8');
      results.typography = true;
    }
    if (payload.colors) {
      fs.writeFileSync(path.join(REFS_DIR, 'colors.md'), genColors(payload.colors), 'utf-8');
      results.colors = true;
    }
    if (payload.spacing) {
      fs.writeFileSync(path.join(REFS_DIR, 'spacing.md'), genSpacing(payload.spacing), 'utf-8');
      results.spacing = true;
    }

    // 2. ★ 核心：同步更新 SKILL.md
    if (payload.typography || payload.colors || payload.spacing) {
      fs.writeFileSync(SKILL_MD_FILE, genSkillMd(payload), 'utf-8');
      results.skillMd = true;
      console.log('  ✅ SKILL.md 已同步更新（AI 助手将读取最新规范）');
    }

    jsonOk(res, { success: true, saved: results, time: new Date().toISOString() });
  } catch (err) {
    jsonErr(res, 400, err.message);
  }
}

function handleGetChangelog(_req, res) {
  try {
    if (fs.existsSync(CHANGELOG_FILE)) {
      jsonOk(res, JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf-8')));
    } else {
      jsonOk(res, { logs: [] });
    }
  } catch (err) {
    jsonErr(res, 500, err.message);
  }
}

async function handlePostChangelog(req, res) {
  try {
    const entry = JSON.parse(await readBody(req));

    let changelog = { logs: [] };
    if (fs.existsSync(CHANGELOG_FILE)) {
      changelog = JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf-8'));
    }

    changelog.logs.push(entry);
    fs.writeFileSync(CHANGELOG_FILE, JSON.stringify(changelog, null, 2), 'utf-8');
    console.log(`  📋 日志已记录: ${entry.time} (${entry.changes.length} 项变更)`);

    jsonOk(res, { success: true, total: changelog.logs.length });
  } catch (err) {
    jsonErr(res, 400, err.message);
  }
}

/** 健康检查 — 前端通过此接口判断 Owner 身份 */
function handlePing(_req, res) {
  jsonOk(res, { ok: true, role: 'owner', ts: Date.now() });
}

// ─── 路由表 ──────────────────────────────────────────────────
const routes = {
  'GET /':              serveEditorPage,
  'GET /ds-spec.html':  serveEditorPage,
  'GET /api/ping':      handlePing,
  'GET /api/read':      handleReadRefs,
  'POST /api/save':     handleSave,
  'GET /api/changelog':  handleGetChangelog,
  'POST /api/changelog': handlePostChangelog,
};

// ═══════════════════════════════════════════════════════════════
//  HTTP 服务
// ═══════════════════════════════════════════════════════════════

const server = http.createServer((req, res) => {
  // 统一设置 CORS
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

  // Preflight
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // 路由匹配
  const handler = routes[`${req.method} ${req.url}`];
  if (handler) {
    handler(req, res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log('');
  console.log('  🎮 大神 App UI 设计规范 — 编辑服务已启动');
  console.log('  ────────────────────────────────────');
  console.log(`  📍 访问地址: http://localhost:${PORT}`);
  console.log(`  📁 Skill 路径: ${SKILL_DIR}`);
  console.log('  💡 编辑后点击保存，自动同步到 SKILL.md + references/*.md');
  console.log('  🔄 CodeMaker & Trae 的 AI 助手将自动读取最新规范');
  console.log('');
});
