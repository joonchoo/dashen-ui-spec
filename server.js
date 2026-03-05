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

// ===== 生成 SKILL.md（AI 助手读取的核心规范文件） =====
function genSkillMd(payload) {
  const typo = payload.typography || {};
  const colors = payload.colors || {};
  const spacing = payload.spacing || {};

  let md = `---
name: dashen-ui-spec
description: 大神 App UI 设计规范 skill。包含字体规范（T1/T2/T3 字号体系、PingFang SC/MiSans 字体族）、颜色规范（文字色、品牌色、背景色、分割线色）、以及模块间距规范。当用户需要生成符合大神 App 设计规范的 UI 组件、页面或任何前端代码时使用，确保视觉风格与大神 App 保持一致。
---

# 大神 App UI 设计规范

## 字体规范

### 字体族
`;
  for (const r of (typo.fontFamily || [])) {
    md += '- **' + r.name + '**：' + r.usage + '\n';
  }

  md += '\n### 字号体系（Token 命名）\n\n| Token | 字体 | 字号 | 字重 | 行高 |\n|-------|------|------|------|------|\n';
  const allTokens = [...(typo.t1||[]), ...(typo.t2||[]), ...(typo.t3||[])];
  for (const r of allTokens) {
    md += '| ' + r.token + ' | ' + r.family + ' | ' + r.size + ' | ' + r.style.replace(/\(\d+\)/, '') + ' | ' + r.lineHeight + ' |\n';
  }

  md += `
### 字重说明
- Regular = 400（正文/辅助文字）
- Medium = 500（标题/强调）
- Semibold / Bold = 600–700（特殊标题，MiSans 场合）

---

## 颜色规范

### 文字色

| Token | 色值 | 用途 |
|-------|------|------|
`;
  for (const r of (colors.textColors || [])) {
    md += '| 文字/' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  md += '\n### 品牌色\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (colors.brandColors || [])) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  md += '\n### 背景色\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (colors.bgColors || [])) {
    md += '| 背景色/' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  md += '\n### 分割线色\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (colors.dividerColors || [])) {
    md += '| 分割线/' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  md += '\n### 蒙层色\n\n| Token | 色值 | 用途 |\n|-------|------|------|\n';
  for (const r of (colors.overlayColors || [])) {
    md += '| ' + r.token + ' | `' + r.value + '` | ' + r.usage + ' |\n';
  }

  // 间距规范
  md += '\n---\n\n## 模块间距规范\n\n### 通用原则\n';
  for (const r of (spacing.pageSpacing || [])) {
    md += '- ' + r.position + '：`' + r.value + '`（' + r.desc + '）\n';
  }

  md += '\n### 常用间距值\n\n| 场景 | 间距值 |\n|------|--------|\n';
  for (const r of (spacing.elementSpacing || [])) {
    md += '| ' + r.scene + ' | `' + r.value + '` |\n';
  }

  md += '\n### 组件尺寸参考\n';
  for (const r of (spacing.componentSize || [])) {
    md += '- ' + r.component + '：' + r.size + '（' + r.note + '）\n';
  }

  md += '\n### 圆角规范\n';
  for (const r of (spacing.borderRadius || [])) {
    md += '- ' + r.scene + '：`' + r.value + '`\n';
  }

  // CSS 变量 — 根据实际颜色数据动态生成
  md += `
---

## 代码生成规范

### CSS 变量定义（推荐）
\`\`\`css
:root {
  /* 文字色 */
`;
  const textColorMap = {};
  for (const r of (colors.textColors || [])) {
    const key = r.token.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '');
    textColorMap[key] = r.value;
    md += '  --color-text-' + key + ': ' + r.value + ';\n';
  }

  md += '\n  /* 品牌色 */\n';
  for (const r of (colors.brandColors || [])) {
    md += '  --color-brand-red: ' + r.value + ';\n';
  }

  md += '\n  /* 背景色 */\n';
  for (const r of (colors.bgColors || [])) {
    const key = r.token.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '');
    md += '  --color-bg-' + key + ': ' + r.value + ';\n';
  }

  md += '\n  /* 分割线 */\n';
  for (const r of (colors.dividerColors || [])) {
    md += '  --color-divider: ' + r.value + ';\n';
  }

  md += `
  /* 字体 */
  --font-primary: "PingFang SC", -apple-system, sans-serif;
  --font-number: "MiSans", "PingFang SC", sans-serif;
}
\`\`\`

### 使用规范
1. **字体**：中文内容优先 \`PingFang SC\`，数字/特殊标题用 \`MiSans\`
2. **颜色**：严格按 Token 使用，不得随意使用未定义色值
3. **间距**：以 \`9px\` 为基础单位，模块间距为其倍数
4. **圆角**：卡片统一 \`12px\`，小标签 \`6–8px\`
5. **字重**：标题 Medium(500)，正文 Regular(400)，强调用 Semibold/Bold

### 参考文件
- 详细字体规范：见 \`references/typography.md\`
- 详细颜色规范：见 \`references/colors.md\`
- 间距规范示例：见 \`references/spacing.md\`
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
