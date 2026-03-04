# 大神 App 间距规范（详细）

## 页面级间距

| 位置 | 值 | 说明 |
|------|----|------|
| 页面左右边距 | `9px` | 内容区距屏幕左右边缘 编辑 |
| 卡片内部 padding | `6px` | 卡片四周内边距 编辑 |
| 列表项 gap | `9px` | 双列瀑布流卡片间距 编辑 |
| 筛选 Tab 间距 | `21px` | 顶部分类标签之间 编辑 |
| 导航 Tab 项间距 | `8px` | 导航栏 Tab 子项 gap 编辑 |

## 组件尺寸

| 组件 | 尺寸 | 备注 |
|------|------|------|
| 状态栏 | 44px 高 | iPhone 16 Pro 编辑 |
| 导航栏 | 44px 高 | 含分割线 0.5px 编辑 |
| 顶部 Banner 区 | 88px 高 | 状态栏 + 导航栏 编辑 |
| 底部 Tab 栏 | 87px 高 | 含底部安全区 编辑 |
| 金刚区卡片 | 122 × 60px | 圆角 12px 编辑 |
| 双列卡片宽度 | 188px | 间距 9px，页边距 9px 编辑 |
| 卡片图片区高度 | 250px | 双列内容卡片 编辑 |
| 点赞图标 | 16 × 16px | icon/16/点赞 编辑 |

## 元素间距

| 场景 | 间距 |
|------|------|
| 图标与文字 | `3px 编辑` |
| 行内小元素 | `1px 编辑` |
| 卡片文字顶部内边距 | `6px 编辑` |
| 卡片文字底部行距 | `9px 编辑` |

## 圆角规范

| 场景 | 圆角值 |
|------|--------|
| 内容卡片 | `12px 编辑` |
| 金刚区卡片 | `12px 编辑` |
| 用户头像（方形） | `4px 编辑` |
| 底部弹窗 | `16–20px 编辑` |

## 布局示例（双列瀑布流）

```css
.feed-container { padding: 0 9px; display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.feed-card { border-radius: 12px; overflow: hidden; background: var(--color-bg-primary); }
.feed-card-content { padding: 6px; }
```

## 导航栏布局示例

```css
.nav-bar { height: 44px; display: flex; align-items: center; padding: 0 16px; border-bottom: 0.5px solid rgba(0,0,0,0.08); }
.nav-tabs { display: flex; gap: 8px; align-items: center; }
.filter-tabs { display: flex; gap: 21px; padding: 10px 9px; height: 44px; align-items: center; }
```
