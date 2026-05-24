# 👤 模块计划：用户画像系统 (user_profile)

> **模块路径**: `src/user_profile/`
> **开发阶段**: Phase 2
> **预估工时**: 3h
> **依赖**: `ai_service`, `common`

---

## 一、模块职责

用户画像系统是整个应用的"起点"，负责：
- 收集用户的兴趣输入（关键词/领域选择）
- 调用 AI 自动生成多份差异化用户画像
- 提供画像选择界面，让用户选择最匹配的画像
- 管理画像状态，为后续卡片生成提供上下文
- 支持画像的动态更新（随互动历史演化）

---

## 二、子任务清单

### 2.1 状态管理 (ProfileStore.js)

- [ ] **T-UP01**: 实现用户画像 Zustand Store
  - `profiles: UserProfile[]` — 系统生成的多份画像
  - `activeProfile: UserProfile | null` — 当前选中的画像
  - `inputInterests: string[]` — 用户输入的兴趣关键词
  - `isGenerating: boolean` — 画像生成中状态
  - `error: string | null` — 错误信息

- [ ] **T-UP02**: 实现 Store Actions
  - `setInputInterests(interests)` — 设置用户输入的兴趣
  - `generateProfiles()` — 调用 AI 服务生成画像
  - `selectProfile(profileId)` — 选择一份画像
  - `updateProfileFromInteraction(cardId, action)` — 根据互动更新画像权重
  - `resetProfiles()` — 重置画像

### 2.2 画像生成逻辑 (ProfileGenerator.js)

- [ ] **T-UP03**: 实现兴趣关键词预处理
  - 关键词去重与合并
  - 同义词归类（如"AI"、"人工智能"、"大模型"归为同域）
  - 兴趣权重初始化（基于输入顺序和频次）

- [ ] **T-UP04**: 实现画像生成调度
  - 调用 `aiService.generateProfiles(interests)` 生成画像
  - 确保生成 3-5 份差异化画像：
    - 画像 A：广度型（覆盖所有兴趣，均衡组合）
    - 画像 B：深度型（聚焦前 2 个兴趣，深入组合）
    - 画像 C：跨界型（选择最远的两个兴趣进行创意组合）
  - 为每份画像计算"探索指数"（跨域程度评分）

- [ ] **T-UP05**: 实现画像动态演化逻辑
  - 根据用户点击卡片、停留时长、评论内容更新兴趣权重
  - 新增被 AI 推荐出的隐含兴趣标签
  - 衰减长期未互动的兴趣标签

### 2.3 画像选择界面 (ProfileSelector.jsx)

- [ ] **T-UP06**: 实现兴趣输入界面
  - 标签式输入框：输入关键词 → 回车 → 生成标签
  - 热门兴趣推荐按钮（快速选择常见领域）
  - 至少输入 3 个兴趣关键词才可生成画像
  - 渐变色标签展示，可删除

- [ ] **T-UP07**: 实现画像选择卡片
  - 3 张画像卡片并排展示（移动端可左右滑动）
  - 每张卡片展示：
    - 画像标题（如"科技深潜者"、"跨界探索家"）
    - 核心兴趣标签（3-5 个彩色标签）
    - 探索指数（星级/进度条）
    - AI 生成的一句话画像描述
  - 选中状态：发光边框 + 缩放动画
  - 3D 翻转效果展示画像正反面信息

- [ ] **T-UP08**: 实现页面过渡动画
  - 从兴趣输入 → 画像生成 → 画像选择 → 进入信息流
  - 每个阶段之间的流畅过渡动画
  - 生成画像时的加载状态（骨架屏 + 文字提示）

### 2.4 样式文件 (profile.css)

- [ ] **T-UP09**: 实现画像模块全部样式
  - 兴趣输入区域样式（标签输入框、推荐按钮）
  - 画像卡片样式（玻璃拟态、渐变背景、3D 翻转）
  - 选中状态样式（发光边框、缩放）
  - 过渡动画样式
  - 响应式布局（桌面 3 列 / 平板 2 列 / 手机 1 列滑动）

---

## 三、核心数据模型

```javascript
UserProfile = {
  id: string,                          // UUID
  title: string,                       // "科技深潜者" / "跨界探索家"
  description: string,                 // 一句话描述
  interests: [
    {
      domain: string,                  // "人工智能"
      keywords: string[],             // ["Agent", "Claude", "ReAct"]
      weight: number,                  // 0~1 权重
    }
  ],
  explorationIndex: number,            // 0~100 跨域探索指数
  recentTopics: string[],             // 最近关注的话题
  interactionHistory: [
    { cardId: string, action: 'click'|'like'|'comment', timestamp: number }
  ],
  generatedAt: number                  // 生成时间戳
}
```

---

## 四、验收标准

- [ ] 用户可输入至少 3 个兴趣关键词
- [ ] AI 生成 3 份差异化画像（Mock 模式下正常展示）
- [ ] 画像卡片展示完整信息且视觉效果精美
- [ ] 选中画像后可流畅过渡到信息流页面
- [ ] 画像数据正确存储在 Zustand Store 中
- [ ] 响应式布局在 375px~1440px 宽度下正常显示

---

## 五、文件清单

```
src/user_profile/
├── user_profile_plan.md    # 本文件
├── ProfileStore.js         # T-UP01, T-UP02
├── ProfileGenerator.js     # T-UP03, T-UP04, T-UP05
├── ProfileSelector.jsx     # T-UP06, T-UP07, T-UP08
└── profile.css             # T-UP09
```
