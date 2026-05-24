import { generateId } from '../common/utils/formatters.js'
import { PRESET_SPARK_CARDS } from '../../spark_cards_output.js'

const MOCK_PROFILES = [
  {
    id: 'preset_tech',
    title: '科技纵深者',
    description: '在技术深处寻找跨界连接的探索者',
    explorationIndex: 72,
    interests: [
      { domain: '人工智能', keywords: ['Agent', 'Claude', 'ReAct框架', '大语言模型', 'RAG'], weight: 0.95 },
      { domain: '芯片', keywords: ['GPU', 'EDA工具', 'RISC-V', '半导体', '张江'], weight: 0.85 },
      { domain: '编程', keywords: ['Python', 'React', 'Rust', '开源社区', 'DevOps'], weight: 0.8 },
      { domain: '金融', keywords: ['科技股', 'AI概念股', '半导体ETF', 'IPO'], weight: 0.65 },
      { domain: '科学', keywords: ['量子计算', '材料科学', '计算化学', 'AI for Science'], weight: 0.7 },
    ],
    generatedAt: Date.now(),
  },
  {
    id: 'preset_observer',
    title: '时事观察家',
    description: '用全球视角洞察文化碰撞的观察者',
    explorationIndex: 85,
    interests: [
      { domain: '时事', keywords: ['Trump', '中美关系', '全球政经', '地缘政治'], weight: 0.9 },
      { domain: '游戏', keywords: ['GTA5', '开放世界', '3A大作', '游戏产业', '引擎技术'], weight: 0.85 },
      { domain: '旅行', keywords: ['美国西海岸', '自驾游', '城市探索', '景观设计'], weight: 0.75 },
      { domain: '文化', keywords: ['好莱坞', '流行文化', '社交媒体', '短视频'], weight: 0.7 },
      { domain: '加密货币', keywords: ['Bitcoin', 'Web3', 'DeFi', '区块链'], weight: 0.6 },
    ],
    generatedAt: Date.now(),
  },
  {
    id: 'preset_creative',
    title: '跨界创意者',
    description: '在不同领域间搭建桥梁的创意者',
    explorationIndex: 90,
    interests: [
      { domain: '芯片', keywords: ['张江半导体', '芯片封装', 'PCB', '晶圆代工'], weight: 0.85 },
      { domain: '上海', keywords: ['张江', '浦东', '科技园区', '城市漫步', '咖啡文化'], weight: 0.8 },
      { domain: '美食', keywords: ['烘焙', '精品咖啡', '分子料理', '上海美食'], weight: 0.65 },
      { domain: '设计', keywords: ['Figma', '设计思维', '极简主义', '用户体验'], weight: 0.7 },
      { domain: '心理学', keywords: ['行为经济学', '认知偏误', '决策科学', '冥想'], weight: 0.55 },
    ],
    generatedAt: Date.now(),
  },
]

const MOCK_CARDS = [
  {
    id: 'card_001',
    title: '当 Agent 遇见芯片：AI 如何重塑半导体设计',
    subtitle: 'AI Agent × 芯片产业',
    coverGradient: 'linear-gradient(135deg, #a855f7, #3b82f6)',
    summary: 'AI Agent 的 ReAct 推理框架正被应用于芯片自动布线与版图优化，将传统需要数月的EDA流程缩短至数天。张江的半导体企业已开始布局这一前沿方向。',
    fullContent: `## AI Agent 改变芯片设计的三个维度

> "AI Agent 正在成为芯片设计的第四范式，从辅助工具演变为设计伙伴。"

### 1. 自动化 EDA 流程

传统芯片设计中的布线、版图优化需要工程师手动调参数月。基于 ReAct 框架的 AI Agent 能自主迭代优化方案，将设计周期从数月压缩到数天。

### 2. 智能验证与测试

AI Agent 可以自动生成测试用例，覆盖传统方法难以触及的边界条件。这意味着芯片流片前的验证效率提升了 10 倍以上。

### 3. 张江的布局

上海张江已聚集了多家 AI+EDA 的初创企业，利用本地半导体产业链优势，打造"AI 芯片设计"的创新闭环。从芯片设计到封装测试，全链条都在智能化升级。

**关键洞察**：AI Agent 的核心能力——规划、推理、工具调用——恰好对应芯片设计中的"架构规划→逻辑综合→物理实现"三大流程。这不是巧合，而是技术演进的必然交汇。`,
    crossDomainInsight: 'AI Agent 的规划-推理-执行循环，恰好映射了芯片设计的架构-综合-实现三大流程',
    sourceDomains: ['人工智能', '芯片'],
    tags: ['#AI芯片', '#EDA', '#张江', '#Agent'],
    noveltyScore: 9,
    template: 'insight',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: ['card_002', 'card_003'],
  },
  {
    id: 'card_002',
    title: 'GTA5 的开放世界：美国西海岸 of 数字镜像',
    subtitle: '游戏 × 地理文化',
    coverGradient: 'linear-gradient(135deg, #10b981, #3b82f6)',
    summary: 'GTA5 中的 Los Santos 并非虚构城市——它是对洛杉矶城市肌理的像素级还原。从好莱坞标志到圣莫尼卡海滩，游戏地图与现实地理的对应关系令人惊叹。',
    fullContent: `## Los Santos：洛杉矶的数字孪生

> "Rockstar 用 2.68 亿美元和 5 年时间，在虚拟世界中重建了一座真实的城市。"

### 地理映射：一比一还原

GTA5 的地图以洛杉矶为原型，几乎每条街道都能找到现实对应。从 Beverly Hills 的豪宅区到 Downtown 的摩天楼群，Rockstar 的设计师实地考察了超过 25 万张照片。

### 文化折射

游戏不仅仅是城市的物理还原，更是美国西海岸文化的浓缩——从好莱坞的浮华到街头的涂鸦，从消费主义的极致表达到底层社会的挣扎。

### 技术突破

RAGE 引擎实现了 49 平方公里的无缝开放世界，在 2013 年这是一个技术奇迹。这也影响了后来的许多开放世界游戏设计哲学。

**关键洞察**：GTA5 证明了虚拟世界可以成为理解真实世界的一扇窗——通过游戏化的方式，玩家获得了对城市地理和社会结构的直觉理解。`,
    crossDomainInsight: '虚拟世界不仅是娱乐产品，更是理解真实城市的认知工具',
    sourceDomains: ['游戏', '旅行'],
    tags: ['#GTA5', '#洛杉矶', '#开放世界', '#数字孪生'],
    noveltyScore: 8,
    template: 'insight',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: ['card_001', 'card_004'],
  },
  {
    id: 'card_003',
    title: '张江 PCB 到 20nm 芯片：一条产业链的完整旅程',
    subtitle: '上海张江 × 半导体制造',
    coverGradient: 'linear-gradient(135deg, #f59e0b, #3b82f6)',
    summary: '从上海张江的 PCB 设计工作室到晶圆代工厂，一张芯片的诞生需要经过封装、测试、光刻等数十道精密工序。张江正成为这条产业链上不可替代的一环。',
    fullContent: `## 芯片诞生记：从设计到产品的完整路径

> "一颗 20nm 芯片的诞生，需要经过 3000 多道工序，横跨多个国家和数周时间。"

### 1. 设计阶段（张江强项）

张江聚集了大量 IC 设计企业，从 FPGA 到 ASIC，从模拟到数字芯片，形成了完整的设计生态。PCB 设计、仿真验证、IP 核集成是张江的核心能力。

### 2. 前端制造

晶圆制造是最关键的环节。虽然最先进的制程不在张江，但在 28nm-90nm 的成熟制程上，张江周边已有完整的制造能力。

### 3. 封装测试（张江特色）

先进封装（如 Chiplet、2.5D/3D 封装）是张江的另一大优势。封装不再只是"包装"，而是成为提升芯片性能的关键技术。

### 4. 产业链协同

张江的独特优势在于：设计、制造、封测、应用四大环节在 10 公里范围内形成闭环。这种集聚效应在全球半导体产业中都极为罕见。

**关键洞察**：张江的半导体产业模式正在从"跟跑"转向"并跑"——在成熟制程 and 先进封装领域，已具备与全球头部企业竞争的实力。`,
    crossDomainInsight: '芯片产业链的地理集聚效应，让张江从"代工基地"升级为"创新枢纽"',
    sourceDomains: ['芯片', '上海'],
    tags: ['#张江', '#半导体', '#PCB', '#产业链'],
    noveltyScore: 9,
    template: 'insight',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: ['card_001'],
  },
  {
    id: 'card_004',
    title: 'Trump 的贸易战与你的芯片股票',
    subtitle: '时事 × 金融投资',
    coverGradient: 'linear-gradient(135deg, #ef4444, #f59e0b)',
    summary: '中美贸易摩擦深刻重塑了全球半导体供应链。对投资者而言，理解地缘政治对芯片产业的影响，比研究财报更为关键。',
    fullContent: `## 地缘政治 x 半导体投资

> "在芯片行业，地缘政治的影响已经超过了技术本身。"

### 供应链重构

贸易战推动了半导体供应链的"去中国化"和"去台化"。美国、日本、欧洲都在建设本土芯片产能，这为相关设备和材料企业带来了巨大的市场机遇。

### 投资逻辑变化

传统基于财报和估值的分析框架已经不够。现在需要理解：
- 出口管制清单的变化
- 补贴政策（如美国 CHIPS Act）
- 技术封锁的范围和节奏

### 张江的机会

在国产替代的大潮中，张江的半导体企业获得了前所未有的市场空间。从 EDA 工具到光刻胶，每个被"卡脖子"的环节都是一个千亿级市场。

**关键洞察**：芯片投资的alpha不再来自产能扩张，而来自技术自主可控的确定性溢价。`,
    crossDomainInsight: '地缘政治正在重新定义芯片产业的价值评估体系',
    sourceDomains: ['时事', '金融'],
    tags: ['#芯片股', '#贸易战', '#半导体', '#投资'],
    noveltyScore: 7,
    template: 'insight',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: ['card_003'],
  },
  {
    id: 'card_005',
    title: '咖啡文化与芯片封装的精密艺术',
    subtitle: '精品咖啡 × 半导体封装',
    coverGradient: 'linear-gradient(135deg, #f97316, #6366f1)',
    summary: '一杯手冲咖啡的萃取过程和芯片封装的精度控制有着惊人的相似——温度、时间、压力的完美平衡。上海的咖啡文化正在与半导体精密制造精神交汇。',
    fullContent: `## 精密的艺术：从咖啡到芯片

> "无论是萃取一杯完美的Espresso还是封装一颗芯片，精密控制都是灵魂。"

### 温度控制

手冲咖啡的水温需要精确到±1°C，芯片封装中的回流焊温度也需要精确控制。温度差1度，咖啡可能过萃，芯片可能虚焊。

### 时间精度

一杯Espresso的萃取时间是25-30秒，芯片封装的固化时间也以秒计算。时间控制决定品质。

### 上海的交汇点

张江科技园区的工程师们，在工作间隙享用精品咖啡。这两种精密文化在这里自然融合——对完美的追求，在不同领域殊途同归。

**关键洞察**：精密制造的精神是普适的——无论你是在萃取咖啡还是在封装芯片，核心都是对细节的极致追求。`,
    crossDomainInsight: '精密控制的艺术在咖啡和芯片领域殊途同归',
    sourceDomains: ['美食', '芯片'],
    tags: ['#咖啡', '#芯片封装', '#张江', '#精密制造'],
    noveltyScore: 10,
    template: 'insight',
    relatedCards: ['card_003'],
  },
  {
    id: 'card_006',
    title: 'SpaceX 火箭回收与 RISC-V 开源芯片',
    subtitle: '航天科技 × 芯片架构',
    coverGradient: 'linear-gradient(135deg, #1d4ed8, #06b6d4)',
    summary: 'SpaceX 通过可回收火箭颠覆了航天产业，RISC-V 通过开源架构颠覆了芯片产业。两者的共同逻辑是：降低准入门槛，让创新民主化。',
    fullContent: `## 颠覆者的共同逻辑

> "SpaceX 和 RISC-V 证明了一件事：当准入门槛降低，创新就会爆发。"

### SpaceX 的颠覆

火箭回收将发射成本降低了 90%，让太空不再是少数国家的专属。SpaceX 的方法论 is: 快速迭代、从失败中学习、软件定义硬件。

### RISC-V 的颠覆

RISC-V 将芯片架构从"私有专利"变为"公共基础设施"。任何公司都可以基于 RISC-V 设计自己的芯片，无需支付昂贵的授权费。

### 张江的连接点

张江的芯片企业正在积极拥抱 RISC-V 生态，就像 SpaceX 拥抱快速迭代一样。开源降低了创新门槛，让更多企业有能力参与芯片设计。

**关键洞察**：SpaceX 和 RISC-V 代表了同一个趋势——技术民主化。当技术门槛降低，创新从集中走向分布。`,
    crossDomainInsight: '技术民主化是SpaceX和RISC-V的共同底层逻辑',
    sourceDomains: ['太空探索', '芯片'],
    tags: ['#SpaceX', '#RISC-V', '#开源', '#技术民主化'],
    noveltyScore: 8,
    template: 'comparison',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: ['card_001'],
  },
]

const MOCK_GRAPH_DATA = {
  topic: '20nm芯片的制造过程',
  nodes: [
    { id: 'n1', label: '单晶硅棒导入', description: '从自然界高纯度石英砂中提炼并拉制单晶硅棒，精密切割抛光成超平整硅晶圆片，作为整个制造之旅的起点底座', type: 'detail', canExpand: false },
    { id: 'n2', label: '精密光刻', description: '在晶圆表面涂覆光敏光刻胶，使用紫外光源透过高精度掩膜版，将纳米级几何电路图案微缩印刻在晶圆表面', type: 'detail', canExpand: true },
    { id: 'n3', label: '等离子蚀刻', description: '利用化学反应和高能等离子体流精准去除未被光刻胶保护的区域，在硅片上雕刻出微观的三维电路沟槽与结构', type: 'detail', canExpand: false },
    { id: 'n4', label: '高能离子注入', description: '向硅晶格基底中高能轰击并注入特定掺杂离子（如磷、硼等），精密改性其导电性能，从而制造出最核心的PN结开关器件', type: 'detail', canExpand: false },
    { id: 'n5', label: '前端晶圆工艺', description: '阶段一：前端晶圆制造（FEOL）。在裸硅片上完整加工出数以亿计的微观有源半导体晶体管器件，是芯片功能的核心载体', type: 'process', canExpand: true },
    { id: 'n6', label: '多层金属互连', description: '利用薄膜沉积工艺（如电镀铜）在晶体管上方铺设多层纳米级极其精细的金属导线，打通晶体管之间的电信号传输物理通路', type: 'detail', canExpand: true },
    { id: 'n7', label: 'CMP表面抛光', description: '化学机械平坦化。利用化学腐蚀和机械研磨对多层金属介质表面进行极致抛光整平，确保后续各层微观结构能精准对齐重叠', type: 'detail', canExpand: false },
    { id: 'n8', label: '后端互连接续', description: '阶段二：后端布线工艺（BEOL）。制造多层高密度立体金属布线网，将数亿个孤立晶体管连结为具备完整逻辑计算能力的集成电路', type: 'process', canExpand: true },
    { id: 'n9', label: '高精晶圆切割', description: '使用超高速物理金刚石划片刀或激光，将测试合格的整块大晶圆极精密地切割分离为成千上万颗微小的独立芯片颗粒(Die)', type: 'detail', canExpand: false },
    { id: 'n10', label: '芯片引线键合', description: '使用超细金线、铜线或微型焊球，通过超声波焊接将裸芯片上的电极焊盘与高强度封装外壳基板的金属引脚进行可靠连接', type: 'detail', canExpand: false },
    { id: 'n11', label: 'BGA球栅封装', description: '球栅阵列封装。使用高性能树脂胶体进行密封保护，并在基座底部排布高密微型锡球阵列，提供芯片物理防护和系统PCB主板物理接口', type: 'detail', canExpand: false },
    { id: 'n12', label: '成品封装与测试', description: '阶段三：后道封装与测试（Packaging & Testing）。实现裸芯片向耐用、可靠的商品化电子元器件实体的转变，并通过最终筛选', type: 'process', canExpand: false },
    { id: 'n13', label: '20nm成品芯片', description: '终极产物：历经三千多道精密物理/化学工序以及为期数周的产业链闭环流转，20nm高集成度芯片封装测试完毕，正式交付出厂应用', type: 'concept', canExpand: true },
  ],
  edges: [
    { id: 'e1', source: 'n1', target: 'n2', type: 'flow', label: '图案投影' },
    { id: 'e2', source: 'n2', target: 'n3', type: 'flow', label: '物理雕刻' },
    { id: 'e3', source: 'n3', target: 'n4', type: 'flow', label: '原子掺杂' },
    { id: 'e4', source: 'n4', target: 'n5', type: 'flow', label: '阶段交付' },
    { id: 'e5', source: 'n5', target: 'n6', type: 'flow', label: '布线沉积' },
    { id: 'e6', source: 'n6', target: 'n7', type: 'flow', label: '介质整平' },
    { id: 'e7', source: 'n7', target: 'n8', type: 'flow', label: '阶段交付' },
    { id: 'e8', source: 'n8', target: 'n9', type: 'flow', label: '晶粒分离' },
    { id: 'e9', source: 'n9', target: 'n10', type: 'flow', label: '电极连通' },
    { id: 'e10', source: 'n10', target: 'n11', type: 'flow', label: '胶体密闭' },
    { id: 'e11', source: 'n11', target: 'n12', type: 'flow', label: '阶段交付' },
    { id: 'e12', source: 'n12', target: 'n13', type: 'flow', label: '成品出厂' },
  ],
}

const GTA5_GRAPH_DATA = {
  topic: 'GTA5的开放世界：美国西海岸的数字镜像',
  nodes: [
    { id: 'n1', label: '实地取景采样', description: '设计团队实地赴洛杉矶拍摄超过25万张高清实景照片、航拍图及街头录音，收集第一手现实都市肌理的材质与空间参考', type: 'detail', canExpand: false },
    { id: 'n2', label: '路网拓扑生成', description: '将洛杉矶现实城市与加州地层的高程遥感数据导入RAGE引擎，拟真生成高速公路、山川、河谷等极其基础的野外与城市底座网格', type: 'detail', canExpand: false },
    { id: 'n3', label: '地标微缩重塑', description: '对好莱坞标志、圣莫尼卡海滩、比弗利山庄等200多个标志性人文地理名胜进行精密三维重建建模，并科学按比例嵌入底座网格', type: 'detail', canExpand: false },
    { id: 'n4', label: '地图几何物理构建', description: '阶段一：三维空间物理构建。打下整个数字镜像的骨架，达成49平方公里高拟真、无缝衔接的加利福尼亚地貌几何拼装', type: 'process', canExpand: true },
    { id: 'n5', label: 'AI路网行为决策', description: '在物理道路上部署复杂的网格寻路算法与避让逻辑，模拟洛杉矶真实的动态拥堵交通流量，以及行人NPC的日常游荡AI', type: 'detail', canExpand: true },
    { id: 'n6', label: '拟真大气昼夜气候', description: '基于实时流体模拟还原加州特有的地中海海洋季风与昼夜更替机制，动态调整晨曦、烈日、落日与暴雨的光影大气散射渲染', type: 'detail', canExpand: false },
    { id: 'n7', label: '城市生态模拟激活', description: '阶段二：动态生态系统激活。将冷冰冰的静态几何空间蜕变演化为具备昼夜自转、实时反射、人车涌流的高动态真实鲜活都市', type: 'process', canExpand: true },
    { id: 'n8', label: '社会阶层街区划分', description: '根据社会阶层分布，规划从罗克福德山奢华豪宅区到戴维斯贫民窟的街区边界，配置完全不同收入群体的车辆、服装及背景音', type: 'detail', canExpand: false },
    { id: 'n9', label: '黑色幽默剧本台词', description: '创作长达数万页的游戏电台广播、讽刺商业广告与NPC随机街头碎碎念台词，倾注美国西海岸消费主义与荒诞喜剧的黑色幽默内核', type: 'detail', canExpand: false },
    { id: 'n10', label: '高自由度物理交互', description: '搭建玩家载具碰撞、警星追踪机制、虚拟互联网和复杂枪弹物理的自由交互网络，打通玩家与镜像社会一切接口', type: 'detail', canExpand: false },
    { id: 'n11', label: '人文社会制度构成', description: '阶段三：人文社会架构充实。将西海岸社会的文化灵魂、社会等级制度与无秩序 of 沙盒玩家行为链路融为一体', type: 'process', canExpand: false },
    { id: 'n12', label: 'GTA5数字镜像世界', description: '终极产物：地图物理骨架、城市生态活性与社会人文体系三位一体完美交融，代表当代游戏工业巅峰的美国西海岸数字化孪生世界', type: 'concept', canExpand: true },
  ],
  edges: [
    { id: 'e1', source: 'n1', target: 'n2', type: 'flow', label: '拓扑铺设' },
    { id: 'e2', source: 'n2', target: 'n3', type: 'flow', label: '地标植入' },
    { id: 'e3', source: 'n3', target: 'n4', type: 'flow', label: '阶段交付' },
    { id: 'e4', source: 'n4', target: 'n5', type: 'flow', label: '注入AI' },
    { id: 'e5', source: 'n5', target: 'n6', type: 'flow', label: '添加气候' },
    { id: 'e6', source: 'n6', target: 'n7', type: 'flow', label: '阶段交付' },
    { id: 'e7', source: 'n7', target: 'n8', type: 'flow', label: '划分阶层' },
    { id: 'e8', source: 'n8', target: 'n9', type: 'flow', label: '台词填补' },
    { id: 'e9', source: 'n9', target: 'n10', type: 'flow', label: '自由交互' },
    { id: 'e10', source: 'n10', target: 'n11', type: 'flow', label: '阶段交付' },
    { id: 'e11', source: 'n11', target: 'n12', type: 'flow', label: '最终融合' },
  ],
}

const MOCK_COMMENT_RECOMMENDATIONS = [
  {
    comment: '张江芯片制造产业的进程怎么样了',
    recommendations: [
      {
        id: 'card_rec_001',
        title: '张江20nm芯片完整制造产业链全解析',
        subtitle: '张江 × 半导体制造',
        summary: '从设计到封测，张江已形成国内最完整的芯片制造产业链。20nm节点的突破标志着从"跟跑"到"并跑"的关键转折。',
        crossDomainInsight: '产业链的地理集聚是张江最大的竞争优势',
        sourceDomains: ['芯片', '上海'],
        tags: ['#张江', '#20nm', '#产业链', '#制造'],
        noveltyScore: 8,
        reasonType: 'comment_based',
        reasonText: '基于你的评论"张江芯片制造" + 兴趣"投资"',
        fullContent: '## 张江20nm芯片制造产业链\n\n张江作为中国半导体产业的核心区域，在20nm成熟制程上已具备完整的产业链能力。',
        template: 'insight',
        coverGradient: 'linear-gradient(135deg, #3b82f6, #f59e0b)',
        isViewed: false,
        createdAt: Date.now(),
        relatedCards: [],
      },
    ],
  },
]

const MOCK_SPARKS = [
  { content: '简单是终极的复杂。', source: '达芬奇', type: 'quote', domain: '艺术', cardSeed: '达芬奇的极简设计哲学如何影响了现代产品设计' },
  { content: '不要温和地走进那个良夜。', source: '狄兰·托马斯', type: 'quote', domain: '文学', cardSeed: '诗歌中的抗争精神与现代人面对AI的态度' },
  { content: 'Think Different.', source: 'Apple', type: 'company', domain: '科技', cardSeed: '苹果的创新哲学与芯片设计的极简主义' },
  { content: '万物皆有裂痕，那是光照进来的地方。', source: '莱昂纳德·科恩', type: 'quote', domain: '音乐', cardSeed: '科恩的音乐哲学与芯片缺陷检测技术的对比' },
  { content: '这里的每一块石头都在讲述时间的故事。', source: '长城·八达岭', type: 'landmark', domain: '历史', cardSeed: '长城的建筑智慧与现代芯片封装技术的联系' },
  { content: '一滴墨水可以引发百万人的思考。', source: '拜伦', type: 'quote', domain: '文学', cardSeed: '文字的力量与AI生成内容的传播机制' },
  { content: '做宇宙中的一道涟漪。', source: 'SpaceX', type: 'company', domain: '航天', cardSeed: 'SpaceX的宇宙观与芯片制造的微观世界' },
  { content: 'Stay hungry, stay foolish.', source: 'Steve Jobs', type: 'quote', domain: '科技', cardSeed: '乔布斯的求知欲与跨学科学习的价值' },
  { content: '上帝不掷骰子。', source: '爱因斯坦', type: 'science', domain: '物理学', cardSeed: '量子力学的不确定性原理与AI的概率推理' },
  { content: '音乐是数学的回声。', source: '毕达哥拉斯', type: 'art', domain: '数学', cardSeed: '音乐与数学的深层联系及算法作曲' },
  { content: '侘寂：不完美中的完美。', source: '日本美学', type: 'culture', domain: '设计', cardSeed: '侘寂美学与芯片缺陷容忍设计' },
  { content: '所有的模型都是错的，但有些是有用的。', source: 'George Box', type: 'science', domain: '统计学', cardSeed: '统计模型与AI大模型的可靠性分析' },
  { content: '一粒沙中见世界。', source: '威廉·布莱克', type: 'quote', domain: '文学', cardSeed: '从一粒沙到芯片晶圆的微观宇宙' },
  { content: 'Move fast and break things.', source: 'Meta (早期)', type: 'company', domain: '科技', cardSeed: '快速迭代理念在芯片设计中的应用' },
  { content: '想象力比知识更重要。', source: '爱因斯坦', type: 'quote', domain: '物理学', cardSeed: '想象力在跨域创新中的核心作用' },
  { content: '真正的发现之旅不在于寻找新风景，而在于拥有新的眼光。', source: '普鲁斯特', type: 'quote', domain: '文学', cardSeed: '用新视角看待熟悉领域的创新方法论' },
  { content: '任何足够先进的技术都与魔法无异。', source: 'Arthur C. Clarke', type: 'quote', domain: '科幻', cardSeed: 'AI技术的魔法感与公众认知偏差' },
  { content: '少即是多。', source: '密斯·凡·德·罗', type: 'quote', domain: '建筑', cardSeed: '极简主义建筑设计与芯片电路优化的共通逻辑' },
  { content: '这里曾是中国近代工业的起点。', source: '上海·杨浦滨江', type: 'landmark', domain: '工业', cardSeed: '上海工业遗产与张江科技园区的百年传承' },
  { content: '人类的伟大在于犯错的能力。', source: '奥斯卡·王尔德', type: 'quote', domain: '文学', cardSeed: '错误在创新过程中的价值——从试错到进化' },
]

// Export mock data accessors
export function getMockProfiles() {
  return MOCK_PROFILES.map(p => ({ ...p, id: generateId() }))
}

export function getMockCards(profileId = (typeof window !== 'undefined' && localStorage.getItem('active_profile_id')) || '') {
  const profile = MOCK_PROFILES.find(p => p.id === profileId) || MOCK_PROFILES[0]
  const interestDomains = new Set(profile.interests.map(i => i.domain))

  const combined = [
    ...MOCK_CARDS,
    ...PRESET_SPARK_CARDS
  ]

  // Filter cards to only those that share at least one domain with the profile's interests
  const filtered = combined.filter(c => {
    const domains = c.sourceDomains || []
    return domains.some(d => interestDomains.has(d))
  })

  // Fallback to all combined if filtering results in no cards
  const finalPool = filtered.length > 0 ? filtered : combined

  return finalPool.map(c => ({
    ...c,
    id: c.id, // Retain original stable IDs to prevent duplication and co-mingling
    createdAt: Date.now() + Math.random() * 1000,
  }))
}

export function getMockRecommendations(comment) {
  return MOCK_COMMENT_RECOMMENDATIONS[0].recommendations.map(r => ({
    ...r,
    id: generateId(),
    createdAt: Date.now(),
  }))
}

export function getMockGraph(topic) {
  if (topic && (topic.includes('GTA5') || topic.includes('西海岸') || topic.includes('数字镜像') || topic.includes('洛杉矶'))) {
    return JSON.parse(JSON.stringify(GTA5_GRAPH_DATA))
  }
  return JSON.parse(JSON.stringify(MOCK_GRAPH_DATA))
}

export function getMockSpark(currentDomains = []) {
  const available = MOCK_SPARKS.filter(s => !currentDomains.includes(s.domain))
  const pool = available.length > 0 ? available : MOCK_SPARKS
  const spark = pool[Math.floor(Math.random() * pool.length)]
  return { ...spark, id: generateId(), isPreset: true, viewedAt: null, generatedFrom: null }
}

export function getMockResponse(messages, options) {
  const lastMsg = messages[messages.length - 1]?.content || ''
  return new Promise(resolve => {
    const delay = 500 + Math.random() * 1000
    setTimeout(() => {
      resolve(JSON.stringify({ response: 'mock', prompt: lastMsg.slice(0, 100) }))
    }, delay)
  })
}

export async function getMockStreamResponse(messages, { onChunk, onComplete }) {
  const text = JSON.stringify({ response: 'mock streaming content' })
  let full = ''
  for (const ch of text) {
    full += ch
    onChunk?.(ch, full)
    await new Promise(r => setTimeout(r, 30))
  }
  onComplete?.(full)
  return full
}
