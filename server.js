const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3200;
const SKILL_DIR = path.join(__dirname, '.codemaker', 'skills', 'dashen-ui-spec');
const REFS_DIR = path.join(SKILL_DIR, 'references');
const CHANGELOG_FILE = path.join(SKILL_DIR, 'changelog.json');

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

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }
  if (req.method === 'GET' && (req.url === '/' || req.url === '/preview.html')) {
    fs.readFile(path.join(SKILL_DIR, 'preview.html'), (e, data) => {
      if (e) { res.writeHead(500); res.end('Error'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(data);
    }); return;
  }
  if (req.method === 'GET' && req.url === '/api/read') {
    try {
      const t = fs.readFileSync(path.join(REFS_DIR, 'typography.md'), 'utf-8');
      const c = fs.readFileSync(path.join(REFS_DIR, 'colors.md'), 'utf-8');
      const s = fs.readFileSync(path.join(REFS_DIR, 'spacing.md'), 'utf-8');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ typography: t, colors: c, spacing: s }));
    } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: e.message })); }
    return;
  }
  if (req.method === 'POST' && req.url === '/api/save') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const p = JSON.parse(body), results = {};
        if (p.typography) { fs.writeFileSync(path.join(REFS_DIR, 'typography.md'), genTypo(p.typography), 'utf-8'); results.typography = true; }
        if (p.colors) { fs.writeFileSync(path.join(REFS_DIR, 'colors.md'), genColors(p.colors), 'utf-8'); results.colors = true; }
        if (p.spacing) { fs.writeFileSync(path.join(REFS_DIR, 'spacing.md'), genSpacing(p.spacing), 'utf-8'); results.spacing = true; }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, saved: results, time: new Date().toISOString() }));
      } catch (e) { res.writeHead(400); res.end(JSON.stringify({ success: false, error: e.message })); }
    }); return;
  }
  // GET /api/changelog — 读取历史日志
  if (req.method === 'GET' && req.url === '/api/changelog') {
    try {
      if (fs.existsSync(CHANGELOG_FILE)) {
        const data = fs.readFileSync(CHANGELOG_FILE, 'utf-8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(data);
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ logs: [] }));
      }
    } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: e.message })); }
    return;
  }
  // POST /api/changelog — 追加一条日志
  if (req.method === 'POST' && req.url === '/api/changelog') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const entry = JSON.parse(body);
        let changelog = { logs: [] };
        if (fs.existsSync(CHANGELOG_FILE)) {
          changelog = JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf-8'));
        }
        changelog.logs.push(entry);
        fs.writeFileSync(CHANGELOG_FILE, JSON.stringify(changelog, null, 2), 'utf-8');
        console.log('  📋 日志已记录: ' + entry.time + ' (' + entry.changes.length + ' 项变更)');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, total: changelog.logs.length }));
      } catch (e) { res.writeHead(400); res.end(JSON.stringify({ success: false, error: e.message })); }
    }); return;
  }
  res.writeHead(404); res.end('Not Found');
});

server.listen(PORT, () => {
  console.log('\n  🎮 大神 App UI 设计规范 — 编辑服务已启动');
  console.log('  ────────────────────────────────────');
  console.log('  📍 访问地址: http://localhost:' + PORT);
  console.log('  📁 Skill 路径: ' + SKILL_DIR);
  console.log('  💡 编辑后点击保存，自动同步到 .md 文件\n');
});
