/**
 * Pre-generate cards for all 25 preset sparks via API.
 * Outputs the results as a JS array for embedding in mockData.js.
 */
import { writeFileSync } from 'fs'

const API_KEY = 'tp-cqhe1rfj0255qj2exoesgf9ttquwjswdy8nxszbjx43q93xg'
const BASE = 'https://token-plan-cn.xiaomimimo.com/v1'
const MODEL = 'mimo-v2.5-pro'

const PRESET_SPARKS = [
  { content: '简单是终极的复杂。', source: '达芬奇', domain: '艺术', cardSeed: '达芬奇的极简设计哲学如何影响了现代产品设计' },
  { content: '不要温和地走进那个良夜。', source: '狄兰·托马斯', domain: '文学', cardSeed: '诗歌中的抗争精神与现代人面对AI变革的态度' },
  { content: 'Think Different.', source: 'Apple', domain: '科技', cardSeed: '苹果的创新哲学与芯片设计的极简主义' },
  { content: '万物皆有裂痕，那是光照进来的地方。', source: '莱昂纳德·科恩', domain: '音乐', cardSeed: '科恩的音乐哲学与芯片缺陷检测技术的对比' },
  { content: '这里的每一块石头都在讲述时间的故事。', source: '长城·八达岭', domain: '历史', cardSeed: '长城的建筑智慧与现代芯片封装技术的联系' },
  { content: '一滴墨水可以引发百万人的思考。', source: '拜伦', domain: '文学', cardSeed: '文字的力量与AI生成内容的传播机制' },
  { content: '做宇宙中的一道涟漪。', source: 'SpaceX', domain: '航天', cardSeed: 'SpaceX的宇宙观与芯片制造的微观世界' },
  { content: 'Stay hungry, stay foolish.', source: 'Steve Jobs', domain: '科技', cardSeed: '乔布斯的求知欲与跨学科学习的价值' },
  { content: '上帝不掷骰子。', source: '爱因斯坦', domain: '物理学', cardSeed: '量子力学的不确定性原理与AI的概率推理' },
  { content: '音乐是数学的回声。', source: '毕达哥拉斯', domain: '数学', cardSeed: '音乐与数学的深层联系及算法作曲的兴起' },
  { content: '侘寂：不完美中的完美。', source: '日本美学', domain: '设计', cardSeed: '侘寂美学与芯片缺陷容忍设计理念' },
  { content: '所有的模型都是错的，但有些是有用的。', source: 'George Box', domain: '统计学', cardSeed: '统计模型与AI大模型的可靠性分析' },
  { content: '一粒沙中见世界。', source: '威廉·布莱克', domain: '文学', cardSeed: '从一粒沙到芯片晶圆的微观宇宙' },
  { content: 'Move fast and break things.', source: 'Meta (早期)', domain: '科技', cardSeed: '快速迭代理念在芯片设计中的应用与反思' },
  { content: '想象力比知识更重要。', source: '爱因斯坦', domain: '物理学', cardSeed: '想象力在跨域创新中的核心作用' },
  { content: '真正的发现之旅不在于寻找新风景，而在于拥有新的眼光。', source: '普鲁斯特', domain: '文学', cardSeed: '用新视角看待熟悉领域的创新方法论' },
  { content: '任何足够先进的技术都与魔法无异。', source: 'Arthur C. Clarke', domain: '科幻', cardSeed: 'AI技术的魔法感与公众认知偏差分析' },
  { content: '少即是多。', source: '密斯·凡·德·罗', domain: '建筑', cardSeed: '极简主义建筑设计与芯片电路优化的共通逻辑' },
  { content: '这里曾是中国近代工业的起点。', source: '上海·杨浦滨江', domain: '工业', cardSeed: '上海工业遗产与张江科技园区的百年传承' },
  { content: '人类的伟大在于犯错的能力。', source: '奥斯卡·王尔德', domain: '文学', cardSeed: '错误在创新过程中的价值——从试错到进化' },
  { content: '我们不是因为看到才相信，而是因为相信才看到。', source: '圣埃克苏佩里', domain: '哲学', cardSeed: '信念驱动的创新与科技突破的心理机制' },
  { content: '代码是写给人看的，附带能被机器执行。', source: 'Harold Abelson', domain: '编程', cardSeed: '代码美学与设计哲学的跨域共通性' },
  { content: '对称性是美的第一法则。', source: '古希腊美学', domain: '艺术', cardSeed: '对称性原理从古希腊到现代物理学的演变' },
  { content: '这座城市不睡觉。', source: '纽约·时代广场', domain: '文化', cardSeed: '不夜城文化与AI全天候运算的隐喻联系' },
  { content: '知识是唯一不会因分享而减少的财富。', source: '爱尔兰谚语', domain: '教育', cardSeed: '开源运动与知识共享经济对创新的推动' },
]

const DOMAIN_PAIRS = [
  '科技', '人工智能', '芯片', '心理学', '游戏', '音乐', '金融',
  '哲学', '设计', '摄影', '历史', '建筑', '文学', '科学', '编程',
]

function pickPair(sparkDomain) {
  const pool = DOMAIN_PAIRS.filter(d => d !== sparkDomain)
  return pool[Math.floor(Math.random() * pool.length)]
}

function parseJSON(text) {
  if (!text) return null
  let s = text.trim()
  const cb = s.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (cb) s = cb[1].trim()
  const om = s.match(/\{[\s\S]*\}/)
  if (om) s = om[0]
  try { return JSON.parse(s) } catch {}
  s = s.replace(/,\s*([}\]])/g, '$1')
  try { return JSON.parse(s) } catch {}
  return null
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

async function generateCard(spark, index) {
  const domainB = pickPair(spark.domain)
  const messages = [
    {
      role: 'system',
      content: `你是跨域知识发现引擎。将两个领域创造性交叉组合生成内容卡片。含title/subtitle/summary(80-100字)/fullContent(500-800字Markdown)/crossDomainInsight/tags(带#)/template(insight|comparison|timeline|quiz)/noveltyScore(1-10)。返回JSON。`,
    },
    {
      role: 'user',
      content: `用户画像：跨域探索者\n兴趣域A：${spark.domain}（关键词：${spark.cardSeed}）\n兴趣域B：${domainB}（关键词：前沿趋势）\n\n请生成一张跨域知识卡片，围绕主题"${spark.cardSeed}"展开，将${spark.domain}与${domainB}进行创造性交叉组合。返回严格JSON格式。`,
    },
  ]

  console.log(`  [${index + 1}/25] Generating: "${spark.cardSeed}" (${spark.domain} × ${domainB})`)

  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.8,
        max_tokens: 5000,
      }),
    })

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content || ''
    const reasoning = data.usage?.completion_tokens_details?.reasoning_tokens || 0
    const tokens = data.usage?.completion_tokens || 0
    const finish = data.choices?.[0]?.finish_reason || ''

    const parsed = parseJSON(content)
    if (parsed?.title) {
      console.log(`    OK: "${parsed.title}" (${tokens}t, ${reasoning}r, ${finish})`)
      return {
        id: `spark_card_${String(index + 1).padStart(2, '0')}`,
        sparkIndex: index,
        title: parsed.title,
        subtitle: parsed.subtitle || `${spark.domain} × ${domainB}`,
        summary: parsed.summary || '',
        fullContent: parsed.fullContent || '',
        crossDomainInsight: parsed.crossDomainInsight || '',
        sourceDomains: [spark.domain, domainB],
        tags: parsed.tags || [],
        noveltyScore: parsed.noveltyScore || 7,
        template: parsed.template || 'insight',
        coverGradient: null,
      }
    }

    console.log(`    PARSE FAIL: ${finish} ${tokens}t content=${content.length}chars`)
    return null
  } catch (err) {
    console.log(`    ERROR: ${err.message}`)
    return null
  }
}

async function main() {
  console.log(`Generating cards for ${PRESET_SPARKS.length} preset sparks...`)
  console.log(`Time: ${new Date().toLocaleString('zh-CN')}\n`)

  const results = []
  let pass = 0
  let fail = 0

  for (let i = 0; i < PRESET_SPARKS.length; i++) {
    const card = await generateCard(PRESET_SPARKS[i], i)
    if (card) {
      results.push(card)
      pass++
    } else {
      fail++
    }
    // Rate limit: 3s between calls
    if (i < PRESET_SPARKS.length - 1) {
      await new Promise(r => setTimeout(r, 3000))
    }
  }

  console.log(`\n========================================`)
  console.log(`Results: ${pass} passed, ${fail} failed out of ${PRESET_SPARKS.length}`)
  console.log(`========================================`)

  // Write to file
  const output = `// Auto-generated preset spark cards
// Generated at: ${new Date().toLocaleString('zh-CN')}
// ${pass}/${PRESET_SPARKS.length} cards generated successfully

export const PRESET_SPARK_CARDS = ${JSON.stringify(results, null, 2)}
`
  writeFileSync('spark_cards_output.js', output)
  console.log(`\nOutput written to spark_cards_output.js`)
  console.log(`Cards: ${results.length}`)

  // Print summary
  console.log(`\n--- Card Summary ---`)
  results.forEach((c, i) => {
    console.log(`${i + 1}. [${c.sourceDomains.join(' × ')}] "${c.title}"`)
    console.log(`   Tags: ${c.tags.join(', ')} | Novelty: ${c.noveltyScore}`)
  })
}

main().catch(console.error)
