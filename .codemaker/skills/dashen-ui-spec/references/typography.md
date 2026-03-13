# 大神 App 字体规范（详细）

## 字体族

| 字体名称 | 使用场景 |
|---------|---------|
| PingFang SC | 中文正文、标题（主字体） |
| MiSans / MiSans VF | 数字、英文强调、游戏化标题 |
| SF Pro Display | iOS 系统 UI（状态栏时间等） |

## Token 完整列表

### T1 级（大字）

| Token | family | size | style | lineHeight |
|-------|--------|------|-------|------------|
| T1/18/18_M | PingFang SC | 18px | Medium(500) | 24–26px |
| T1/16/16_M | PingFang SC | 16px | Medium(500) | 24px |
| T1/16/16_R | PingFang SC | 16px | Regular(400) | 21px |

### T2 级（中字）

| Token | family | size | style | lineHeight |
|-------|--------|------|-------|------------|
| T2/15/15_M | PingFang SC | 15px | Medium(500) | 19–22px |
| T2/14/14_M | PingFang SC | 14px | Medium(500) | 18–22px |
| T2/14/14_R | PingFang SC | 14px | Regular(400) | 18–22px |
| T2/13/13_M | PingFang SC | 13px | Medium(500) | 17–20px |
| T2/13/13_R | PingFang SC | 13px | Regular(400) | 17–20px |

### T3 级（小字）

| Token | family | size | style | lineHeight |
|-------|--------|------|-------|------------|
| T3/12/12_M | PingFang SC | 12px | Medium(500) | 14–16px |
| T3/12/12_R | PingFang SC | 12px | Regular(400) | 14–16px |
| T3/10/10_M | PingFang SC | 10px | Medium(500) | 13px |

### MiSans 特殊场景

| 用途 | family | size | style | lineHeight |
|------|--------|------|-------|------------|
| 游戏化大标题 | MiSans VF | 34px | Bold(700) | 34px |
| 卡片主标题 | MiSans VF | 20px | Semibold(600) | 20px |
| 卡片副标题 | MiSans VF | 18px | Semibold(600) | 24px |
| 强调文字 | MiSans | 16px | Bold(700) | 16–20px |
| 徽章数字 | MiSans VF | 12px | Bold(700) | 10px |
| 小角标 | MiSans | 10px | Bold(700) | 10px |

## CSS 实现示例

```css
/* T1 级 */
.text-t1-18-medium { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 18px; font-weight: 500; line-height: 26px; }
.text-t1-16-medium { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 16px; font-weight: 500; line-height: 24px; }
.text-t1-16-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 16px; font-weight: 400; line-height: 21px; }

/* T2 级 */
.text-t2-14-medium { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 14px; font-weight: 500; line-height: 22px; }
.text-t2-14-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 14px; font-weight: 400; line-height: 22px; }
.text-t2-13-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 13px; font-weight: 400; line-height: 20px; }

/* T3 级 */
.text-t3-12-regular { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 12px; font-weight: 400; line-height: 16px; }
.text-t3-10-medium { font-family: "PingFang SC", -apple-system, sans-serif; font-size: 10px; font-weight: 500; line-height: 13px; }

/* MiSans 特殊场景 */
.text-misans-title { font-family: "MiSans VF", "PingFang SC", sans-serif; font-size: 20px; font-weight: 600; line-height: 20px; }
.text-misans-bold { font-family: "MiSans", "PingFang SC", sans-serif; font-size: 18px; font-weight: 700; line-height: 24px; }
.text-misans-badge { font-family: "MiSans VF", "PingFang SC", sans-serif; font-size: 12px; font-weight: 700; line-height: 10px; }
```