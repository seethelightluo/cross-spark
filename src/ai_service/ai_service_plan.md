# 🤖 模块计划：AI 服务层 (ai_service)

> **模块路径**: `src/ai_service/`
> **开发阶段**: Phase 1
> **预估工时**: 3h
> **依赖**: `common`

---

## 一、模块职责

作为整个应用与 LLM 的唯一通信层，负责：
- 统一的 LLM API 调用封装（支持 OpenAI / 豆包 / 其他兼容 API）
- Prompt 模板管理与动态注入
- AI 响应的解析、校验与错误处理
- 开发阶段的 Mock 数据管理
- 流式输出 (Streaming) 支持

---

## 二、子任务清单

### 2.1 API 客户端 (aiClient.js)

- [ ] **T-AI01**: 实现基础 LLM API 客户端
  - 封装 `fetch` / `axios` 的 HTTP 调用
  - 支持配置 API Key、Base URL、Model 名称
  - 支持环境变量读取 (`VITE_AI_API_KEY`, `VITE_AI_BASE_URL`)
  - 统一错误处理（网络错误、API 限流、Token 超限）
  - 超时控制（默认 30s）

- [ ] **T-AI02**: 实现流式输出 (SSE Streaming) 支持
  - 支持 `stream: true` 模式
  - 实时回调 `onChunk(text)` 逐字输出
  - 完成回调 `onComplete(fullText)`
  - 错误回调 `onError(error)`
  - 用于卡片内容生成时的打字机效果

- [ ] **T-AI03**: 实现请求队列与速率限制
  - 并发请求限制（最多 3 个同时请求）
  - 请求排队机制
  - 重试逻辑（指数退避，最多 3 次）
  - 缓存已生成内容避免重复调用

### 2.2 Prompt 模板管理 (prompts.js)

- [ ] **T-AI04**: 设计并实现 `PROFILE_GENERATION` prompt
  - 输入：用户兴趣关键词列表
  - 输出格式：JSON 结构化用户画像
  - 要求 AI 识别深层兴趣关联和潜在兴趣方向
  - 生成 3-5 份差异化画像供用户选择

- [ ] **T-AI05**: 设计并实现 `CARD_GENERATION` prompt
  - 输入：用户画像 + 兴趣组合对 (domainA + domainB)
  - 输出格式：JSON 卡片数据（title, subtitle, summary, fullContent, tags, crossDomainInsight）
  - 强调跨域连接的创造性和新颖性
  - 内容质量约束：简洁性 + 新颖性 + 价值感
  - 控制输出长度：摘要 ≤ 100 字，详情 ≤ 800 字

- [ ] **T-AI06**: 设计并实现 `COMMENT_RECOMMENDATION` prompt
  - 输入：用户评论 + 当前卡片数据 + 用户画像
  - 输出格式：1-3 张新推荐卡片的 JSON 数组
  - 规则约束：必须与当前卡片或评论至少一个 + 画像另一兴趣点组合
  - 确保推荐具有递进性，非简单重复

- [ ] **T-AI07**: 设计并实现 `GRAPH_DECOMPOSITION` prompt
  - 输入：复杂主题描述
  - 输出格式：JSON 图结构（nodes + edges）
  - 分解为 5-12 个子节点，每个节点有简短描述
  - 节点类型区分：流程节点 / 概念节点 / 细节节点
  - 确保图结构有清晰的层级和逻辑关系

- [ ] **T-AI08**: 实现 Prompt 模板引擎
  - 支持变量插值（`{{variable}}` 语法）
  - 支持条件段落（根据上下文动态拼接 prompt 片段）
  - System / User / Assistant 消息结构管理

### 2.3 响应解析器 (responseParser.js)

- [ ] **T-AI09**: 实现 JSON 响应安全解析器
  - 从 AI 响应中提取 JSON（处理 markdown code block 包裹情况）
  - JSON Schema 校验（确保必填字段存在）
  - 字段默认值填充
  - 解析失败时的 graceful fallback

- [ ] **T-AI10**: 实现内容安全过滤
  - 基础敏感词过滤
  - 内容长度校验与截断
  - 确保生成内容符合平台规范

### 2.4 Mock 数据 (mockData.js)

- [ ] **T-AI11**: 创建完整的 Mock 数据集
  - 3 份模拟用户画像（不同兴趣组合）
    - 画像 A：科技 + 金融（计算机学生 + 芯片股票）
    - 画像 B：游戏 + 时事（GTA5 + Trump）
    - 画像 C：AI + 美食（大模型 + 城市探索）
  - 每份画像对应 5 张预生成卡片
  - 3 组评论→推荐的模拟数据
  - 2 个图结构拆解的模拟数据（如"20nm芯片制造过程"）

- [ ] **T-AI12**: 实现 Mock 模式开关
  - 环境变量 `VITE_USE_MOCK=true` 控制
  - Mock 模式下模拟 API 延迟（500ms~1500ms 随机）
  - Mock 模式下模拟流式输出效果
  - 无缝切换，上层调用代码无需修改

---

## 三、API 调用接口设计

```javascript
// 对外暴露的统一接口
export const aiService = {
  // 生成用户画像
  generateProfiles(interests: string[]): Promise<UserProfile[]>,

  // 生成内容卡片
  generateCard(profile: UserProfile, domainPair: [string, string]): Promise<Card>,

  // 基于评论生成推荐
  generateRecommendation(comment: string, currentCard: Card, profile: UserProfile): Promise<Card[]>,

  // 生成图结构拆解
  generateGraph(topic: string): Promise<{ nodes: GraphNode[], edges: Edge[] }>,

  // 流式生成卡片内容
  streamCardContent(cardId: string, onChunk: (text) => void): Promise<void>,
}
```

---

## 四、验收标准

- [ ] Mock 模式下所有接口返回合理数据
- [ ] AI 模式下所有 prompt 返回格式正确的 JSON
- [ ] 流式输出在前端展示为逐字打字效果
- [ ] 网络错误时有友好的 fallback 提示
- [ ] API Key 不泄露到前端代码中（通过环境变量管理）
- [ ] 响应解析器覆盖所有异常 JSON 格式

---

## 五、文件清单

```
src/ai_service/
├── ai_service_plan.md     # 本文件
├── aiClient.js            # T-AI01, T-AI02, T-AI03
├── prompts.js             # T-AI04 ~ T-AI08
├── responseParser.js      # T-AI09, T-AI10
└── mockData.js            # T-AI11, T-AI12
```
