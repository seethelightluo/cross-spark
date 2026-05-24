cd E:\tiktok_competition
npm run dev

中文名：思维火花 · 知识星图 
英文名：CrossSpark
标语 (Slogan)：“刷到懂您的跨界瞬间，点燃思考的火花。”


# 🎯 TikTok AI 卡片体验 — 总体实施计划

> **赛道一｜AI体验：刷到懂你的瞬间**
> 设计并实现一个基于 AI 能力的"卡片体验"，在抖音信息流中被刷到的瞬间即可成立。

---

## 一、项目概述

### 1.1 核心理念

本项目构建一个 **"AI 跨域知识发现引擎"**，通过分析用户的多维兴趣画像，将看似无关的兴趣领域进行 **创造性交叉组合**，生成高度个性化、具有新颖性和价值感的内容卡片。用户在信息流中"刷到"即可获得知识洞察，评论互动后 AI 实时生成新的推荐，形成 **"刷到→惊喜→互动→再发现"** 的正向体验循环。

### 1.2 核心功能清单

| 编号 | 功能 | 描述 |
|------|------|------|
| F1 | 用户画像系统 | 基于兴趣记录自动生成多份用户画像 |
| F2 | 卡片生成引擎 | AI 将用户多维兴趣进行跨域组合，生成精细化卡片 |
| F3 | 信息流界面 | 优先推荐 3 张卡片的选择界面，支持滑动浏览 |
| F4 | 卡片详情页 | 简洁、新颖、有价值感的详细内容展示 |
| F5 | 评论与推荐系统 | 基于用户评论 + 当前卡片 + 画像，实时生成新推荐 |
| F6 | 图结构拆解 | 复杂话题的流程拆分与图结构可视化 |
| F7 | Sparking 灵感火花 | 底部常驻跨域灵感条，可点击进入完整卡片 |

### 1.3 评审维度对齐

| 评审维度 | 权重 | 我们的应对策略 |
|----------|------|----------------|
| 场景与问题洞察 | 20% | 精准命中"碎片化学习"需求，跨域兴趣组合创造"恰好需要"的时刻 |
| AI能力与产品结合 | 15% | AI 全链路参与：画像生成→卡片创作→评论理解→推荐生成→知识拆解 |
| 体验完整性 | 30% | 刷到即用，零学习成本，3 秒内完成首次交互，卡片即内容 |
| 用户价值感 | 20% | 跨域知识洞察带来"恍然大悟"的即时满足感 |
| 创新性与延展潜力 | 15% | 评论驱动的动态推荐 + 图结构深挖，形成持续复访动机 |

---

## 二、技术架构

### 2.1 技术选型

| 层级 | 技术 | 理由 |
|------|------|------|
| **前端框架** | Vite + React 18 | 极速 HMR，轻量构建，适合快速原型 |
| **状态管理** | Zustand | 轻量无 boilerplate，适合中小型应用 |
| **样式方案** | Vanilla CSS + CSS Variables | 最大灵活性，支持动态主题和高级动画 |
| **AI 服务** | OpenAI GPT-4o API / 豆包 API | 强大的跨域知识生成和语义理解能力 |
| **图可视化** | React Flow / D3.js | 专业级交互式图结构渲染 |
| **动画** | Framer Motion | React 生态最佳动画库，流畅微交互 |
| **HTTP 请求** | Axios | 稳定的 HTTP 客户端，支持拦截器 |
| **路由** | React Router v6 | 标准 SPA 路由方案 |
| **图标** | Lucide React | 现代简洁图标库 |
| **字体** | Google Fonts (Inter / Noto Sans SC) | 中英文混排最佳体验 |

### 2.2 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│                    前端应用 (Vite + React)                │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │ 信息流   │  │ 卡片详情 │  │ 评论推荐 │  │ 图拆解   │ │
│  │ Feed UI  │  │ Detail   │  │ Comment  │  │ Graph    │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘ │
│       │              │              │              │      │
│  ┌────┴──────────────┴──────────────┴──────────────┴────┐ │
│  │              状态管理层 (Zustand Store)               │ │
│  └────┬──────────────┬──────────────┬──────────────┬────┘ │
│       │              │              │              │      │
│  ┌────┴─────┐  ┌─────┴────┐  ┌─────┴────┐  ┌─────┴────┐ │
│  │用户画像  │  │卡片生成  │  │推荐引擎  │  │图结构    │ │
│  │Profile   │  │Card Gen  │  │Recommend │  │Decompose │ │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘ │
│       └──────────────┴──────────────┴──────────────┘      │
│                          │                                │
│                  ┌───────┴───────┐                        │
│                  │  AI 服务层    │                        │
│                  │  (API Client) │                        │
│                  └───────┬───────┘                        │
└──────────────────────────┼───────────────────────────────┘
                           │
                   ┌───────┴───────┐
                   │  LLM API     │
                   │  (GPT-4o /   │
                   │   豆包)       │
                   └──────────────┘
```

### 2.3 目录结构规划

```
tiktok_competition/
├── plan.md                          # 总体计划 (本文件)
├── task.md                          # 原始任务描述
├── package.json                     # 项目依赖
├── vite.config.js                   # Vite 配置
├── index.html                       # 入口 HTML
│
├── src/
│   ├── main.jsx                     # 应用入口
│   ├── App.jsx                      # 根组件 & 路由
│   ├── index.css                    # 全局样式 & 设计系统
│   │
│   ├── user_profile/                # 模块1: 用户画像系统
│   │   ├── user_profile_plan.md     # 模块计划
│   │   ├── ProfileStore.js          # 画像状态管理
│   │   ├── ProfileGenerator.js      # 画像生成逻辑
│   │   ├── ProfileSelector.jsx      # 画像选择组件
│   │   └── profile.css              # 模块样式
│   │
│   ├── card_engine/                 # 模块2: 卡片生成引擎
│   │   ├── card_engine_plan.md      # 模块计划
│   │   ├── CardStore.js             # 卡片状态管理
│   │   ├── CardGenerator.js         # 卡片生成逻辑
│   │   ├── CardCombiner.js          # 跨域兴趣组合算法
│   │   └── cardTemplates.js         # 卡片模板定义
│   │
│   ├── feed_ui/                     # 模块3: 信息流界面
│   │   ├── feed_ui_plan.md          # 模块计划
│   │   ├── FeedPage.jsx             # 信息流主页面
│   │   ├── CardPreview.jsx          # 卡片预览组件
│   │   ├── SwipeContainer.jsx       # 滑动容器
│   │   └── feed.css                 # 信息流样式
│   │
│   ├── card_detail/                 # 模块4: 卡片详情页
│   │   ├── card_detail_plan.md      # 模块计划
│   │   ├── DetailPage.jsx           # 详情页主组件
│   │   ├── ContentRenderer.jsx      # 内容渲染器
│   │   ├── ActionBar.jsx            # 操作栏 (点赞/收藏/分享)
│   │   └── detail.css               # 详情页样式
│   │
│   ├── comment_recommend/           # 模块5: 评论与推荐系统
│   │   ├── comment_recommend_plan.md # 模块计划
│   │   ├── CommentSection.jsx       # 评论区组件
│   │   ├── RecommendEngine.js       # 推荐引擎逻辑
│   │   ├── RecommendCards.jsx       # 推荐卡片展示
│   │   └── comment.css              # 评论样式
│   │
│   ├── graph_decompose/             # 模块6: 图结构拆解系统
│   │   ├── graph_decompose_plan.md  # 模块计划
│   │   ├── GraphView.jsx            # 图可视化主组件
│   │   ├── GraphGenerator.js        # 图结构生成逻辑
│   │   ├── GraphNode.jsx            # 自定义节点组件
│   │   └── graph.css                # 图样式
│   │
│   ├── sparking/                    # 模块7: Sparking 灵感火花
│   │   ├── sparking_plan.md         # 模块计划
│   │   ├── SparkStore.js            # 灵感状态管理
│   │   ├── SparkGenerator.js        # 灵感生成引擎
│   │   ├── SparkBar.jsx             # 底部灵感条组件
│   │   └── sparking.css             # 灵感条样式
│   │
│   ├── ai_service/                  # 模块8: AI 服务层
│   │   ├── ai_service_plan.md       # 模块计划
│   │   ├── aiClient.js              # LLM API 客户端
│   │   ├── prompts.js               # Prompt 模板管理
│   │   ├── mockData.js              # 开发用 Mock 数据
│   │   └── responseParser.js        # AI 响应解析器
│   │
│   └── common/                      # 模块9: 公共组件与工具
│       ├── common_plan.md           # 模块计划
│       ├── components/              # 通用 UI 组件
│       │   ├── Loading.jsx
│       │   ├── ErrorBoundary.jsx
│       │   ├── AnimatedCard.jsx
│       │   └── GlassPanel.jsx
│       ├── hooks/                   # 自定义 Hooks
│       │   ├── useAnimation.js
│       │   └── useIntersection.js
│       └── utils/                   # 工具函数
│           ├── formatters.js
│           └── constants.js
│
└── public/
    ├── favicon.svg
    └── fonts/
```

---

## 三、模块分解与依赖关系

### 3.1 模块依赖图

```
common (基础层)
  ↑
ai_service (AI 服务层)
  ↑
user_profile (用户画像) ──→ card_engine (卡片生成)
                              ↑            ↓
                         comment_recommend  feed_ui (信息流)
                              ↑            ↓        ↓
                         graph_decompose ← card_detail (详情页)
                                                    ↑
                                           sparking (灵感火花)
                                           底部常驻，跨域灵感
                                           点击可生成完整卡片
```

### 3.2 开发顺序（关键路径）

| 阶段 | 模块 | 依赖 | 预估工时 |
|------|------|------|----------|
| Phase 0 | `common` 公共组件 | 无 | 2h |
| Phase 1 | `ai_service` AI 服务层 | common | 3h |
| Phase 2 | `user_profile` 用户画像 | ai_service | 3h |
| Phase 3 | `card_engine` 卡片生成 | ai_service, user_profile | 4h |
| Phase 4 | `feed_ui` 信息流界面 | card_engine, common | 4h |
| Phase 4.5 | `sparking` 灵感火花 | ai_service, card_engine, common | 3h |
| Phase 5 | `card_detail` 卡片详情页 | card_engine, common | 4h |
| Phase 6 | `comment_recommend` 评论推荐 | ai_service, card_engine, user_profile | 4h |
| Phase 7 | `graph_decompose` 图结构拆解 | ai_service, common | 5h |
| Phase 8 | 集成测试 & 体验打磨 | 全部 | 4h |
| Phase 9 | `enhancements` 可选改进模块 | 全部 | 5-9h (按需) |

**核心功能工时：~36h | 含改进模块：~45h**

---

## 四、数据流设计

### 4.1 核心数据模型

```javascript
// 用户画像
UserProfile = {
  id: string,
  interests: [{ domain: string, keywords: string[], weight: number }],
  recentTopics: string[],
  interactionHistory: CardInteraction[],
  generatedAt: timestamp
}

// 内容卡片
Card = {
  id: string,
  title: string,                    // 吸引眼球的标题
  subtitle: string,                 // 跨域组合说明
  coverImage: string,               // 封面图/插图
  summary: string,                  // 3行精华摘要
  fullContent: string,              // 详情页完整内容 (Markdown)
  sourceDomains: string[],          // 来源兴趣域 (如 ["芯片", "上海"])
  crossDomainInsight: string,       // 跨域洞察点
  tags: string[],
  noveltyScore: number,             // 新颖度评分
  createdAt: timestamp,
  relatedCards: string[]            // 关联卡片 ID
}

// 评论
Comment = {
  id: string,
  cardId: string,
  content: string,
  createdAt: timestamp,
  triggeredCards: string[]          // 由此评论触发生成的卡片
}

// 图结构节点
GraphNode = {
  id: string,
  label: string,
  description: string,
  type: 'process' | 'concept' | 'detail',
  children: string[]
}
```

### 4.2 核心交互流程

```
用户进入应用
    │
    ▼
[画像选择/生成] ──→ 选择或自动匹配一份画像
    │
    ▼
[信息流页面] ──→ 展示 3 张 AI 推荐卡片 (跨域组合)
    │
    ├── 左右滑动浏览更多卡片
    │
    ▼
[点击卡片] ──→ 进入详情页
    │
    ├── 阅读精华内容
    ├── 点击"详细了解" ──→ 图结构拆解
    │
    ▼
[发表评论] ──→ AI 分析评论 + 当前卡片 + 用户画像
    │
    ▼
[生成新推荐] ──→ 1-3 张新卡片出现在推荐区域
    │
    ▼
[循环探索] ──→ 返回信息流或继续深入
```

---

## 五、UI/UX 设计方向

### 5.1 视觉风格

- **整体风格**：暗色系 + 玻璃拟态 (Glassmorphism)，贴合抖音暗色调风格
- **色彩系统**：
  - 主色：`hsl(260, 85%, 65%)` 紫色渐变（科技感/知识探索）
  - 辅助色：`hsl(200, 90%, 60%)` 蓝色渐变（信任/深度）
  - 强调色：`hsl(340, 80%, 60%)` 粉红色渐变（吸引力/互动）
  - 背景：`hsl(230, 25%, 8%)` 深色底（沉浸感）
- **字体**：Inter (英文) + Noto Sans SC (中文)
- **卡片设计**：圆角 16px，毛玻璃背景，微光边框，悬浮阴影
- **动画**：卡片入场弹簧动画、滑动物理模拟、内容渐显

### 5.2 关键页面

1. **画像选择页**：流光背景 + 3D 卡片翻转选择
2. **信息流页**：TikTok 式竖屏卡片流，3 张推荐卡片 + 下拉加载更多
3. **卡片详情页**：全屏沉浸式阅读，底部评论栏，右侧操作栏
4. **图结构页**：交互式知识图谱，缩放/拖拽/点击展开

---

## 六、AI Prompt 工程策略

### 6.1 Prompt 设计原则

- **结构化输出**：所有 AI 响应要求 JSON 格式，便于解析
- **跨域组合指令**：明确要求 AI 将两个看似无关的领域进行创造性连接
- **质量控制**：在 prompt 中嵌入评分标准（新颖性/实用性/简洁性）
- **上下文管理**：将用户画像、当前卡片、评论历史作为上下文注入

### 6.2 关键 Prompt 模板

- `PROFILE_GENERATION`：基于兴趣关键词生成结构化用户画像
- `CARD_GENERATION`：跨域兴趣组合生成卡片内容
- `COMMENT_RECOMMENDATION`：基于评论理解生成新推荐
- `GRAPH_DECOMPOSITION`：将复杂主题拆解为图结构

---

## 七、开发规范

### 7.1 代码规范
- ESLint + Prettier 统一代码风格
- 组件命名：PascalCase (如 `CardPreview.jsx`)
- 工具函数命名：camelCase (如 `formatTimestamp.js`)
- CSS 命名：BEM 方法论 (如 `.card-preview__title--highlighted`)

### 7.2 Git 工作流
- 主分支：`main`
- 功能分支：`feature/模块名` (如 `feature/card-engine`)
- 每个模块完成后合并到 main

### 7.3 Mock 优先策略
- 所有 AI 调用先用 Mock 数据开发
- Mock 数据覆盖所有核心场景
- AI API 接入作为最后一步替换

---

## 八、风险与应对

| 风险 | 概率 | 影响 | 应对措施 |
|------|------|------|----------|
| LLM API 响应延迟 | 高 | 中 | 流式输出 + 骨架屏 + 预生成缓存 |
| 跨域组合质量不稳定 | 中 | 高 | 多次生成取最佳 + 质量评分过滤 |
| 图结构可视化性能 | 低 | 中 | 限制节点数量 + 虚拟化渲染 |
| API 配额限制 | 中 | 中 | Mock 数据兜底 + 本地缓存 |

---

## 九、现有方案不足与改进分析

> **分析原则**：天气/节气仅为 task.md 举例，非硬性需求；"以 Agent 形式呈现"指用 Agent 开发实现，最终交付 demo；用户画像由系统自动生成。

当前方案经对标 task.md 评审维度，识别出 **4 个关键不足**：

| # | 不足 | 影响评审维度 | 严重程度 | 改进方案 |
|---|------|-------------|---------|----------|
| W1 | 缺少"持续变化"与复访机制 | 创新性与延展潜力 (15%) | 致命 | E1 再见计时器 (5min/30min/3天) |
| W2 | 缺少知识探索记忆 | 用户价值感 (20%) + 创新性 (15%) | 致命 | E2 Agent 探索记忆系统 |
| W3 | 卡片互动方式单一(仅评论) | 体验完整性 (30%) | 重要 | E3 轻量微交互 |
| W4 | 无社交分享传播能力 | 创新性与延展潜力 (15%) | 次要 | E4 社交分享卡片 |

### 已纳入核心流程的修正

- ~~入口过重~~ → 系统自动生成 3 份画像(各 20 兴趣点)，用户一键选择进入
- ~~实时情境感知~~ → 天气仅为举例，降级为可选
- ~~Agent 人格化身~~ → Agent 是实现方式，最终交付 demo

### 推荐实施优先级

- **必做包 (5.5h)**: E1 再见计时器 + E2 Agent记忆 — 解决复访闭环
- **竞争力包 (7.5h)**: + E3 轻量微交互 — 提升体验完整性(30%权重)
- **完整包 (9h)**: + E4 社交分享 — 全维度覆盖

> 详细改进方案见 [`enhancements_plan.md`](src/enhancements/enhancements_plan.md)

---

## 十、子模块计划索引

### 核心模块

| 模块 | 计划文件 | 状态 |
|------|----------|------|
| 公共组件与工具 | [`common_plan.md`](src/common/common_plan.md) | 待开发 |
| AI 服务层 | [`ai_service_plan.md`](src/ai_service/ai_service_plan.md) | 待开发 |
| 用户画像系统 | [`user_profile_plan.md`](src/user_profile/user_profile_plan.md) | 待开发 |
| 卡片生成引擎 | [`card_engine_plan.md`](src/card_engine/card_engine_plan.md) | 待开发 |
| 信息流界面 | [`feed_ui_plan.md`](src/feed_ui/feed_ui_plan.md) | 待开发 |
| 卡片详情页 | [`card_detail_plan.md`](src/card_detail/card_detail_plan.md) | 待开发 |
| 评论与推荐系统 | [`comment_recommend_plan.md`](src/comment_recommend/comment_recommend_plan.md) | 待开发 |
| 图结构拆解系统 | [`graph_decompose_plan.md`](src/graph_decompose/graph_decompose_plan.md) | 待开发 |
| Sparking 灵感火花 | [`sparking_plan.md`](src/sparking/sparking_plan.md) | 待开发 |

### 可选改进模块

| 改进项 | 子模块路径 | 优先级 | 状态 |
|--------|-----------|--------|------|
| E1 再见计时器 | `enhancements/see_you_timer/` | P0 必做 | 待开发 |
| E2 Agent 探索记忆 | `enhancements/agent_memory/` | P0 必做 | 待开发 |
| E3 轻量微交互 | `enhancements/micro_interaction/` | P1 | 待开发 |
| E4 社交分享卡片 | `enhancements/social_share/` | P2 | 待开发 |

> 详细改进方案见 [`enhancements_plan.md`](src/enhancements/enhancements_plan.md)

