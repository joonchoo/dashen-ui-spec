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
| T1/18/18_M | PingFang SC | 18px | Medium | 24–26px |
| T1/16/16_M | PingFang SC | 16px | Medium | 24px |
| T1/16/16_R | PingFang SC | 16px | Regular | 21px |

### T2 级（中字）
| Token | family | size | style | lineHeight |
|-------|--------|------|-------|------------|
| T2/15/15_M | PingFang SC | 15px | Medium | 19–22px |
| T2/14/14_M | PingFang SC | 14px | Medium | 18–22px |
| T2/14/14_R | PingFang SC | 14px | Regular | 18–22px |
| T2/13/13_M | PingFang SC | 13px | Medium | 17–20px |
| T2/13/13_R | PingFang SC | 13px | Regular | 17–20px |

### T3 级（小字）
| Token | family | size | style | lineHeight |
|-------|--------|------|-------|------------|
| T3/12/12_M | PingFang SC | 12px | Medium | 14–16px |
| T3/12/12_R | PingFang SC | 12px | Regular | 14–16px |
| T3/10/10_M | PingFang SC | 10px | Medium | 13px |

### MiSans 特殊场景
| 用途 | family | size | style | lineHeight |
|------|--------|------|-------|------------|
| 游戏化大标题 | MiSans VF | 34px | Bold | 34px |
| 卡片主标题 | MiSans VF | 20px | Semibold | 20px |
| 卡片副标题 | MiSans / MiSans VF | 18px | Demibold/Semibold | 24px |
| 强调文字 | MiSans | 16px | Bold | 16–20px |
| 徽章数字 | MiSans VF | 12px | Bold | 10px |
| 小角标 | MiSans | 10px | Bold | 10px |

## CSS 实现示例

```css
/* T1 - 页面主标题 */
.text-t1-medium {
  font-family: "PingFang SC", -apple-system, sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
}

/* T2 - 内容文字 */
.text-t2-regular {
  font-family: "PingFang SC", -apple-system, sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
}

/* T3 - 辅助小字 */
.text-t3-regular {
  font-family: "PingFang SC", -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}

/* MiSans 数字/标题 */
.text-misans-bold {
  font-family: "MiSans", "PingFang SC", sans-serif;
  font-size: 18px;
  font-weight: 700;
  line-height: 24px;
}
```
