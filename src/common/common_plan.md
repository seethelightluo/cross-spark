# 📦 模块计划：公共组件与工具 (common)

> **模块路径**: `src/common/`
> **开发阶段**: Phase 0 (最先开发)
> **预估工时**: 2h
> **依赖**: 无

---

## 一、模块职责

提供整个应用共享的基础设施，包括：
- 通用 UI 组件（Loading、错误边界、动画卡片、玻璃面板等）
- 自定义 React Hooks（动画、滚动检测等）
- 工具函数（格式化、常量定义等）
- 全局设计系统（CSS Variables、动画关键帧）

---

## 二、子任务清单

### 2.1 设计系统 (Design System)

- [ ] **T-C01**: 创建 `index.css` 全局样式文件
  - 定义 CSS Variables 色彩系统（暗色主题）
    - `--color-primary`: 紫色渐变 `hsl(260, 85%, 65%)`
    - `--color-secondary`: 蓝色渐变 `hsl(200, 90%, 60%)`
    - `--color-accent`: 粉红渐变 `hsl(340, 80%, 60%)`
    - `--color-bg`: 深色底 `hsl(230, 25%, 8%)`
    - `--color-surface`: 卡片面 `hsl(230, 25%, 12%)`
    - `--color-text`: 主文字 `hsl(0, 0%, 95%)`
    - `--color-text-secondary`: 次文字 `hsl(0, 0%, 60%)`
  - 定义间距系统 (`--spacing-xs` ~ `--spacing-2xl`)
  - 定义圆角系统 (`--radius-sm` ~ `--radius-xl`)
  - 定义阴影系统 (`--shadow-sm` ~ `--shadow-glow`)
  - 定义 z-index 层级 (`--z-base` ~ `--z-modal`)
  - 引入 Google Fonts: Inter + Noto Sans SC
  - 定义排版系统 (h1~h6, body, caption)

- [ ] **T-C02**: 定义全局动画关键帧
  - `@keyframes fadeIn` — 淡入
  - `@keyframes slideUp` — 从下滑入
  - `@keyframes slideInRight` — 从右滑入
  - `@keyframes pulse` — 呼吸光效
  - `@keyframes shimmer` — 骨架屏闪光
  - `@keyframes float` — 悬浮效果
  - `@keyframes glassBorder` — 玻璃边框流光

### 2.2 通用 UI 组件

- [ ] **T-C03**: 实现 `Loading.jsx` 加载状态组件
  - 骨架屏模式 (Skeleton)：模拟卡片形状的加载占位
  - 旋转加载模式 (Spinner)：渐变色旋转环
  - 流式加载模式 (Streaming)：打字机效果文字加载
  - 支持 `size` 属性 (sm / md / lg)

- [ ] **T-C04**: 实现 `ErrorBoundary.jsx` 错误边界组件
  - 捕获子组件渲染错误
  - 展示友好的错误提示界面
  - 提供"重试"按钮
  - 支持自定义 fallback UI

- [ ] **T-C05**: 实现 `AnimatedCard.jsx` 动画卡片基础组件
  - 玻璃拟态 (Glassmorphism) 背景效果
  - 入场弹簧动画（可配置延迟）
  - 悬浮抬升效果 (hover scale + shadow)
  - 点击缩放反馈
  - 支持 `variant` 属性 (default / highlighted / compact)

- [ ] **T-C06**: 实现 `GlassPanel.jsx` 玻璃面板组件
  - `backdrop-filter: blur()` 毛玻璃效果
  - 可配置模糊程度和透明度
  - 微光边框效果
  - 作为各种弹窗/面板/卡片的底层容器

- [ ] **T-C07**: 实现 `Tag.jsx` 标签组件
  - 渐变色标签
  - 支持不同颜色主题 (primary / secondary / accent)
  - 支持可点击和只读两种模式

- [ ] **T-C08**: 实现 `Button.jsx` 按钮组件
  - 变体：primary / secondary / ghost / icon
  - 尺寸：sm / md / lg
  - 加载状态 (isLoading)
  - 渐变色背景 + hover 流光效果

### 2.3 自定义 Hooks

- [ ] **T-C09**: 实现 `useAnimation.js`
  - 入场动画 Hook，配合 Intersection Observer
  - 支持配置动画类型、延迟、持续时间
  - 返回 `ref` 和 `isVisible` 状态

- [ ] **T-C10**: 实现 `useIntersection.js`
  - 元素可见性检测 Hook
  - 支持配置 threshold 和 rootMargin
  - 用于信息流中卡片的懒加载触发

- [ ] **T-C11**: 实现 `useDebounce.js`
  - 输入防抖 Hook
  - 用于评论输入等场景，减少 AI 调用频率

### 2.4 工具函数

- [ ] **T-C12**: 实现 `constants.js`
  - API 端点常量
  - 默认用户兴趣分类列表
  - 卡片类型枚举
  - 动画时长常量

- [ ] **T-C13**: 实现 `formatters.js`
  - `formatTimestamp(ts)` — 时间戳格式化为"3分钟前"等
  - `truncateText(text, maxLen)` — 文本截断
  - `generateId()` — UUID 生成器
  - `shuffleArray(arr)` — Fisher-Yates 洗牌

---

## 三、验收标准

- [ ] 所有 CSS Variables 在不同组件中可正常引用
- [ ] 通用组件可在 Storybook 或独立页面中单独渲染
- [ ] 动画在 60fps 下流畅运行（Chrome DevTools Performance 验证）
- [ ] Hooks 在 React StrictMode 下无 double-invoke 问题
- [ ] 暗色主题下所有组件对比度符合 WCAG AA 标准

---

## 四、文件清单

```
src/common/
├── common_plan.md           # 本文件
├── components/
│   ├── Loading.jsx          # T-C03
│   ├── ErrorBoundary.jsx    # T-C04
│   ├── AnimatedCard.jsx     # T-C05
│   ├── GlassPanel.jsx       # T-C06
│   ├── Tag.jsx              # T-C07
│   └── Button.jsx           # T-C08
├── hooks/
│   ├── useAnimation.js      # T-C09
│   ├── useIntersection.js   # T-C10
│   └── useDebounce.js       # T-C11
└── utils/
    ├── constants.js         # T-C12
    └── formatters.js        # T-C13
```
