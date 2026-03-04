---
name: dashen-ui-spec
description: 大神 App UI 设计规范 skill。包含字体规范（T1/T2/T3 字号体系、PingFang SC/MiSans 字体族）、颜色规范（文字色、品牌色、背景色、分割线色）、以及模块间距规范。当用户需要生成符合大神 App 设计规范的 UI 组件、页面或任何前端代码时使用，确保视觉风格与大神 App 保持一致。
---

# 大神 App UI 设计规范

## 字体规范

### 字体族
- **主字体**：PingFang SC（中文内容首选）
- **数字/英文强调**：MiSans / MiSans VF
- **系统字体**：SF Pro Display（iOS 系统标签，如状态栏时间）

### 字号体系（Token 命名）

| Token | 字体 | 字号 | 字重 | 行高 |
|-------|------|------|------|------|
| T1/16/16_M | PingFang SC | 16px | Medium | 24px |
| T1/16/16_R | PingFang SC | 16px | Regular | 21px |
| T1/18/18_M | PingFang SC | 18px | Medium | 24–26px |
| T2/15/15_M | PingFang SC | 15px | Medium | 19–22px |
| T2/14/14_M | PingFang SC | 14px | Medium | 18–22px |
| T2/14/14_R | PingFang SC | 14px | Regular | 18–22px |
| T2/13/13_M | PingFang SC | 13px | Medium | 17–20px |
| T2/13/13_R | PingFang SC | 13px | Regular | 17–20px |
| T3/12/12_M | PingFang SC | 12px | Medium | 14–16px |
| T3/12/12_R | PingFang SC | 12px | Regular | 14–16px |
| T3/10/10_M | PingFang SC | 10px | Medium | 13px |

### 字重说明
- Regular = 400（正文/辅助文字）
- Medium = 500（标题/强调）
- Semibold / Bold = 600–700（特殊标题，MiSans 场合）

---

## 颜色规范

### 文字色

| Token | 色值 | 用途 |
|-------|------|------|
| 文字/文字_标题_2025改版 | `#000000` | 主标题、最高优先级文字 |
| 文字/文字_标题 | `#17171B` | 次级标题 |
| 文字/文字_辅助_2025改版 | `rgba(60, 60, 67, 0.6)` | 辅助文字、说明文字 |
| 文字/文字_次要提醒_2025改版 | `rgba(60, 61, 67, 0.3)` | 占位符、弱提示 |
| 文字/文字_弱提醒_2025改版 | `rgba(60, 60, 67, 0.18)` | 极弱提示 |
| 文字/文字_辅助 | `rgba(40, 50, 72, 0.5)` | 旧版辅助文字 |
| 文字/文字_次要提示 | `rgba(40, 50, 72, 0.3)` | 旧版次要提示 |
| 文字/文字_纯白 | `#FFFFFF` | 深色背景上的文字 |
| 文字/文字_纯白_60%透明度 | `rgba(255, 255, 255, 0.6)` | 深色背景辅助文字 |

### 品牌色

| Token | 色值 | 用途 |
|-------|------|------|
| 品牌/无限红 | `#FA4A4A` | 主品牌红，点赞、强调、CTA |

### 背景色

| Token | 色值 | 用途 |
|-------|------|------|
| 背景色/一级背景 | `#FFFFFF` | 页面主背景 |
| 背景色/二级背景 | `#F8F8FA` | 卡片、内容区背景 |
| 背景色/三级背景 | `#ECEDF2` | 输入框、标签背景 |

### 分割线色

| Token | 色值 | 用途 |
|-------|------|------|
| 分割线/分割线_纯黑_8%透明度 | `rgba(0, 0, 0, 0.08)` | 常规分割线 |
| 分割线/分割线_纯黑_12%透明度 | `rgba(0, 0, 0, 0.12)` | 强调分割线 |

### 蒙层色

| Token | 色值 | 用途 |
|-------|------|------|
| 蒙层遮罩/遮罩_纯黑_50%透明度 | `rgba(0, 0, 0, 0.5)` | 弹窗遮罩 |

---

## 模块间距规范

### 通用原则
- 页面左右边距：`9px`（内容距屏幕边缘）
- 卡片内部 padding：`6px`
- 卡片圆角：`12px`
- 列表项之间 gap：`9px`

### 常用间距值

| 场景 | 间距值 |
|------|--------|
| 图标与文字间距 | `3px` |
| 行内元素小间距 | `1px` |
| 导航 Tab 项间距 | `8px` |
| 筛选标签间距 | `21px` |
| 卡片内文字与图片间距 | `6px` |
| 页面标准左边距 | `9px` |

### 组件尺寸参考
- 导航栏高度：`44px`
- 状态栏高度：`44px`（iPhone 16 Pro）
- 顶部 Banner 区域：`88px`（状态栏 + 导航栏）
- 底部 Tab 栏高度：`87px`
- 列表卡片宽度（双列）：`188px`
- 金刚区卡片尺寸：`122 × 60px`，圆角 `12px`

---

## 代码生成规范

### CSS 变量定义（推荐）
```css
:root {
  /* 文字色 */
  --color-text-title: #000000;
  --color-text-secondary: rgba(60, 60, 67, 0.6);
  --color-text-hint: rgba(60, 61, 67, 0.3);
  --color-text-white: #FFFFFF;

  /* 品牌色 */
  --color-brand-red: #FA4A4A;

  /* 背景色 */
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F8F8FA;
  --color-bg-tertiary: #ECEDF2;

  /* 分割线 */
  --color-divider: rgba(0, 0, 0, 0.08);
  --color-divider-strong: rgba(0, 0, 0, 0.12);

  /* 字体 */
  --font-primary: "PingFang SC", -apple-system, sans-serif;
  --font-number: "MiSans", "PingFang SC", sans-serif;
}
```

### 使用规范
1. **字体**：中文内容优先 `PingFang SC`，数字/特殊标题用 `MiSans`
2. **颜色**：严格按 Token 使用，不得随意使用未定义色值
3. **间距**：以 `9px` 为基础单位，模块间距为其倍数
4. **圆角**：卡片统一 `12px`，小标签 `6–8px`
5. **字重**：标题 Medium(500)，正文 Regular(400)，强调用 Semibold/Bold

### 参考文件
- 详细字体规范：见 `references/typography.md`
- 详细颜色规范：见 `references/colors.md`
- 间距规范示例：见 `references/spacing.md`