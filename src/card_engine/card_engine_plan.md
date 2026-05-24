# 🃏 模块计划：卡片生成引擎 (card_engine)

> **模块路径**: `src/card_engine/`
> **开发阶段**: Phase 3
> **预估工时**: 4h
> **依赖**: `ai_service`, `user_profile`, `common`

---

## 一、模块职责

卡片生成引擎是应用的"心脏"，负责：
- 从用户画像中提取兴趣域并进行 **跨域组合**
- 调用 AI 生成具有新颖性和价值感的卡片内容
- 管理卡片的生命周期（生成、缓存、更新、回收）
- 提供卡片的批量生成和按需生成能力
- 确保卡片内容的多样性和非重复性

---

## 二、子任务清单

### 2.1 状态管理 (CardStore.js)

- [ ] **T-CE01**: 实现卡片 Zustand Store
  - `cards: Map<string, Card>` — 已生成的所有卡片
  - `feedCards: string[]` — 当前信息流中的卡片 ID 列表
  - `recommendedCards: string[]` — 当前推荐的 3 张卡片 ID
  - `isGenerating: boolean` — 生成中状态
  - `generationQueue: GenerationTask[]` — 生成任务队列

- [ ] **T-CE02**: 实现 Store Actions
  - `generateFeedCards(profile)` — 为画像生成信息流卡片
  - `generateSingleCard(domainPair)` — 按需生成单张卡片
  - `addCard(card)` — 添加卡片到缓存
  - `getCardById(id)` — 获取卡片详情
  - `refreshRecommendations(profile)` — 刷新推荐卡片
  - `markCardViewed(id)` — 标记卡片已读
  - `removeCard(id)` — 从信息流移除卡片

### 2.2 跨域兴趣组合算法 (CardCombiner.js)

- [ ] **T-CE03**: 实现兴趣域组合生成器
  - 从用户画像中提取所有兴趣域
  - 生成所有可能的兴趣对 (domainA, domainB) 笛卡尔积
  - 计算每对的"跨域距离"（语义相似度的反面，越远越有创意）
  - 按优先级排序：
    1. 高权重兴趣 + 低权重兴趣（确保惊喜感）
    2. 高跨域距离对（确保新颖感）
    3. 最近互动兴趣 + 长尾兴趣（确保相关性）

- [ ] **T-CE04**: 实现组合去重与多样性保证
  - 已生成的组合对不重复使用
  - 确保连续 3 张推荐卡片覆盖不同兴趣域
  - 在同一兴趣域内轮换不同子关键词
  - 例：不能连续推荐 3 张都和"芯片"相关的卡片

- [ ] **T-CE05**: 实现组合增强（加入时事/场景元素）
  - 根据当前时间注入时间维度（如"2026年"、"夏季"）
  - 根据当前日期注入节气/节日元素
  - 可选：注入地理位置元素（如"上海"、"张江"）
  - 让卡片内容具有"刚好此刻需要"的即时感

### 2.3 卡片生成逻辑 (CardGenerator.js)

- [ ] **T-CE06**: 实现批量卡片生成流程
  - 首次进入信息流时，预生成 6 张卡片
  - 优先展示的 3 张从中选取跨域距离最高的
  - 后台预生成 3 张备选，用于下拉加载
  - 生成完一批后自动排队下一批

- [ ] **T-CE07**: 实现单卡片生成流程
  - 调用 `aiService.generateCard(profile, domainPair)`
  - 解析 AI 响应并构造 Card 对象
  - 校验卡片质量（标题长度、内容完整性）
  - 质量不达标则重新生成（最多 2 次）

- [ ] **T-CE08**: 实现卡片内容增强
  - 为卡片自动生成适合的 emoji 标记
  - 为卡片生成"跨域洞察金句"（一句话总结跨域关联）
  - 标记卡片的"新颖度评分"（AI 自评 1-10 分）
  - 生成 3-5 个相关标签 (tags)

### 2.4 卡片模板 (cardTemplates.js)

- [ ] **T-CE09**: 定义卡片视觉模板系统
  - **知识洞察型**：标题 + 跨域金句 + 摘要 + 标签（默认）
  - **数据对比型**：两个领域的数据/事实对比（表格式）
  - **时间线型**：按时间线展示跨域发展轨迹
  - **问答型**：以"你知道 X 和 Y 的关系吗？"开头
  - 每种模板定义对应的 CSS 类名和布局结构

- [ ] **T-CE10**: 实现卡片封面色彩系统
  - 根据兴趣域映射渐变色主题
    - 科技类：蓝紫渐变
    - 金融类：金绿渐变
    - 文化类：橙红渐变
    - 生活类：粉蓝渐变
  - 双兴趣域混合渐变（domainA 色 → domainB 色）
  - 支持自定义渐变角度和过渡点

---

## 三、核心数据模型

```javascript
Card = {
  id: string,                          // UUID
  title: string,                       // "当 Agent 遇见芯片：AI 如何重塑半导体设计"
  subtitle: string,                    // "计算机 × 芯片产业"
  coverGradient: string,              // "linear-gradient(135deg, #6366f1, #06b6d4)"
  summary: string,                     // ≤100字 精华摘要
  fullContent: string,                 // 详情页 Markdown 内容
  crossDomainInsight: string,         // "AI Agent 正在成为芯片设计的第四范式..."
  sourceDomains: [string, string],    // ["人工智能", "芯片产业"]
  sourceKeywords: [string[], string[]], // [["Agent","ReAct"], ["张江","PCB"]]
  tags: string[],                      // ["#AI芯片", "#张江", "#半导体"]
  template: 'insight' | 'comparison' | 'timeline' | 'quiz',
  noveltyScore: number,                // 1-10
  isViewed: boolean,
  createdAt: number,
  relatedCards: string[]
}

GenerationTask = {
  id: string,
  domainPair: [string, string],
  status: 'pending' | 'generating' | 'done' | 'failed',
  retryCount: number
}
```

---

## 四、验收标准

- [ ] 从用户画像生成 6 张跨域卡片，标题和内容均有跨域特征
- [ ] 3 张推荐卡片覆盖不同兴趣域，无重复
- [ ] 卡片渐变色正确映射到兴趣域
- [ ] 下拉加载触发新卡片生成
- [ ] 卡片内容质量校验机制正常工作
- [ ] Mock 模式下生成流程完整可用

---

## 五、文件清单

```
src/card_engine/
├── card_engine_plan.md     # 本文件
├── CardStore.js            # T-CE01, T-CE02
├── CardCombiner.js         # T-CE03, T-CE04, T-CE05
├── CardGenerator.js        # T-CE06, T-CE07, T-CE08
└── cardTemplates.js        # T-CE09, T-CE10
```
