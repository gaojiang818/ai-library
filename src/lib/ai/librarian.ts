import { CATEGORY_META, type Book, type LibrarianRecommendation } from "../types";

export interface LibrarianInput {
  message: string;
  books: Book[];
  focusBook?: Book | null;
}

export interface LibrarianResult {
  reply: string;
  recommendations: LibrarianRecommendation[];
  suggestedListTitle: string;
  providerMode: "mock" | "openai" | "gemini";
}

interface IntentRule {
  id: string;
  label: string;
  listTitle: string;
  keywords: string[];
  preferredSlugs: string[];
  intro: string;
  closingTip: string;
}

const INTENT_RULES: IntentRule[] = [
  {
    id: "office",
    label: "职场办公提效",
    listTitle: "职场办公高频提效书单",
    keywords: [
      "周报",
      "邮件",
      "ppt",
      "幻灯片",
      "汇报",
      "excel",
      "表格",
      "公式",
      "wps",
      "开会",
      "会议",
      "纪要",
      "办公",
      "上班",
      "加班",
      "效率",
      "打工",
    ],
    preferredSlugs: [
      "prompt-formula-4-steps",
      "weekly-report-and-work-email",
      "meeting-notes-to-action-items",
      "ai-ppt-from-idea-to-slides",
      "excel-and-data-with-ai",
    ],
    intro:
      "非常理解上班族最想要的不是讲概念，而是「明天上班就能少加一小时班」。我按从易到难帮你挑出了最贴合日常办公的几篇实战指南，每篇里面都附带可以直接复制改写的提示词模板：",
    closingTip:
      "建议今天先挑其中 1 个你明天就要面对的任务（比如写周报或整理会议纪要）套用一次，马上就能感受到省时间的爽感。",
  },
  {
    id: "hr_admin",
    label: "HR 与行政效率",
    listTitle: "HR 与行政 AI 实战书单",
    keywords: ["hr", "人事", "招聘", "面试", "简历", "行政", "团建", "年会", "制度", "员工"],
    preferredSlugs: [
      "hr-and-admin-ai-playbook",
      "meeting-notes-to-action-items",
      "weekly-report-and-work-email",
      "ai-safety-and-workplace-boundaries",
    ],
    intro:
      "HR 和行政日常要处理大量重复沟通、活动方案和文档整理，非常适合用 AI 把琐事减负，把精力留给真正需要人情味的工作。为你挑选了这份专属入门书单：",
    closingTip:
      "小提醒：处理简历或员工资料时，记得参考最后一本的「30 秒脱敏法」，隐去姓名和联系方式再提问更稳妥。",
  },
  {
    id: "sales_marketing",
    label: "销售与市场运营",
    listTitle: "销售与市场运营 AI 书单",
    keywords: [
      "销售",
      "客户",
      "话术",
      "拜访",
      "成交",
      "市场",
      "运营",
      "推广",
      "活动",
      "竞品",
      "转化",
    ],
    preferredSlugs: [
      "sales-and-marketing-ai-assistant",
      "xiaohongshu-and-wechat-copywriting",
      "remove-ai-tone-writing",
      "ai-ppt-from-idea-to-slides",
    ],
    intro:
      "做销售、市场和运营，核心竞争力是懂客户和快响应。我帮你组合了一套「客户陪练 + 接地气文案 + 提案汇报」的实用书单，上手非常快：",
    closingTip:
      "最推荐立刻试一下「模拟挑剔客户陪练」模板，拜访前和 AI 演练 5 分钟，临场会从容很多。",
  },
  {
    id: "content_writing",
    label: "文案写作与自媒体",
    listTitle: "零基础文案与自媒体提效书单",
    keywords: [
      "文案",
      "写作",
      "小红书",
      "公众号",
      "自媒体",
      "朋友圈",
      "标题",
      "选题",
      "ai味",
      "润色",
      "画图",
      "配图",
      "海报",
      "副业",
      "变现",
    ],
    preferredSlugs: [
      "xiaohongshu-and-wechat-copywriting",
      "remove-ai-tone-writing",
      "ai-image-design-for-non-designers",
      "ai-side-hustle-and-personal-brand",
    ],
    intro:
      "想用 AI 做文案、小红书或轻副业，最怕写出来满屏套话没人看。这份书单重点解决「找选题、去 AI 味、配好图、找到务实切口」四个关键环节：",
    closingTip:
      "记住一个小秘诀：先把你自己真实的小故事和碎碎念发给 AI，再让它整理润色，写出来的东西最有温度。",
  },
  {
    id: "prompt",
    label: "提示词与提问技巧",
    listTitle: "让 AI 听懂人话：提问进阶书单",
    keywords: [
      "提示词",
      "prompt",
      "提问",
      "怎么问",
      "不好用",
      "套话",
      "听不懂",
      "指令",
      "调教",
    ],
    preferredSlugs: [
      "prompt-formula-4-steps",
      "remove-ai-tone-writing",
      "build-personal-ai-assistant-no-code",
      "ai-first-lesson-for-beginners",
    ],
    intro:
      "很多人觉得 AI 不聪明，其实只需要换一种提问方式，效果立刻天差地别。不用死记复杂咒语，先读下面这几篇，15 分钟就能掌握「把需求说清楚」的万能技巧：",
    closingTip:
      "练熟 4 步提问公式后，别忘了把你最顺手的提示词存成专属小助手，以后就不用每次重复打了。",
  },
  {
    id: "nocode",
    label: "零代码助手与知识库",
    listTitle: "零代码个人 AI 助手与知识库书单",
    keywords: [
      "零代码",
      "助手",
      "智能体",
      "知识库",
      "第二大脑",
      "笔记",
      "整理资料",
      "pdf",
      "自动化",
      "工作流",
    ],
    preferredSlugs: [
      "build-personal-ai-assistant-no-code",
      "personal-knowledge-base-with-ai",
      "prompt-formula-4-steps",
      "ai-side-hustle-and-personal-brand",
    ],
    intro:
      "不需要懂任何编程，现在用现成工具就能搭出听你指挥的私人小助手和可对话的个人知识库。按下面这个顺序读，零基础也能顺利搭起来：",
    closingTip:
      "建议先从「每周重复做 2 次以上」的一件小事开始封装，跑顺之后再扩展成个人资料库。",
  },
  {
    id: "study",
    label: "学习读书与自我提升",
    listTitle: "AI 私人导师：学习与备考书单",
    keywords: ["学习", "读书", "考证", "英语", "口语", "老师", "家长", "备考", "教学", "看书"],
    preferredSlugs: [
      "ai-for-teachers-and-learners",
      "personal-knowledge-base-with-ai",
      "ai-first-lesson-for-beginners",
      "prompt-formula-4-steps",
    ],
    intro:
      "把 AI 当成 24 小时耐心不发脾气的私教，是普通人性价比最高的用法。下面这几篇能帮你把长资料读薄、用费曼学习法扎实记住知识：",
    closingTip:
      "可以试试用文中的「费曼检验助手」模板，把刚学完的内容用自己的话复述给 AI，记忆效果会好很多。",
  },
  {
    id: "beginner",
    label: "零基础系统入门",
    listTitle: "AI 零基础小白入门必读书单",
    keywords: [
      "小白",
      "零基础",
      "新手",
      "入门",
      "刚开始",
      "从哪学",
      "怎么学",
      "焦虑",
      "工具",
      "推荐",
      "安全",
      "隐私",
    ],
    preferredSlugs: [
      "ai-first-lesson-for-beginners",
      "choose-your-everyday-ai-tools",
      "prompt-formula-4-steps",
      "ai-safety-and-workplace-boundaries",
    ],
    intro:
      "完全零基础反而没有思维包袱，现在开始刚刚好！你不需要背专业术语，也不需要学写代码。我为你排好了最轻松的「入门四部曲」，每天花 15 分钟就能从容上手：",
    closingTip:
      "读完前 3 篇之后，可以随时回来告诉我你的职业或每天最花时间的事，我再帮你定制下一阶段的实战书单。",
  },
];

function scoreBookForQuery(book: Book, queryLower: string): number {
  let score = 0;
  const haystacks = [
    { text: book.title.toLowerCase(), weight: 8 },
    { text: book.subtitle.toLowerCase(), weight: 5 },
    { text: book.audience.toLowerCase(), weight: 5 },
    { text: book.summary.toLowerCase(), weight: 3 },
    { text: book.tags.join(" ").toLowerCase(), weight: 7 },
    { text: CATEGORY_META[book.category].label.toLowerCase(), weight: 4 },
  ];

  // Match Chinese 2-char bigrams & ASCII words
  const asciiWords = queryLower.match(/[a-z0-9]{2,}/g) || [];
  const chineseOnly = queryLower.replace(/[^\u4e00-\u9fa5]/g, "");
  const bigrams: string[] = [];
  for (let i = 0; i < chineseOnly.length - 1; i++) {
    bigrams.push(chineseOnly.slice(i, i + 2));
  }

  const tokens = Array.from(new Set([...asciiWords, ...bigrams]));

  for (const token of tokens) {
    for (const h of haystacks) {
      if (h.text.includes(token)) {
        score += h.weight;
      }
    }
  }

  if (book.featured) {
    score += 1;
  }

  return score;
}

function buildStepLabel(index: number): string {
  const labels = ["第 1 步 · 先看这本", "第 2 步 · 接着上手", "第 3 步 · 实战巩固", "第 4 步 · 拓展加分"];
  return labels[index] || `第 ${index + 1} 步`;
}

function buildMockResponse(input: LibrarianInput): LibrarianResult {
  const { message, books, focusBook } = input;
  const queryLower = message.trim().toLowerCase();

  // Case 1: User asked specifically about a current book
  if (focusBook) {
    const others = books
      .filter((b) => b.slug !== focusBook.slug)
      .map((b) => ({
        book: b,
        score:
          scoreBookForQuery(b, queryLower) +
          (b.category === focusBook.category ? 6 : 0) +
          (b.difficulty === "zero" ? 2 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((x) => x.book);

    const selected = [focusBook, ...others];
    const takeawaysPreview = focusBook.takeaways
      .slice(0, 3)
      .map((t, i) => `${i + 1}. ${t}`)
      .join("\n");

    const reply = [
      `关于《${focusBook.title}》，结合你提到的「${message.trim()}」，我给你提炼了最实用的上手建议：`,
      "",
      `这本书非常适合「${focusBook.audience}」，预计只需 ${focusBook.readMinutes} 分钟。阅读时建议重点抓住这 3 个收获：`,
      takeawaysPreview,
      "",
      focusBook.promptTemplates.length > 0
        ? `最省力的用法：直接翻到页面底部的「拿来即用提示词模板」（比如《${focusBook.promptTemplates[0].title}》），把括号里的内容换成你自己的情况，复制去试跑一遍就能立刻见效。`
        : "建议边读边拿一个手头的真实小任务试着操作一次，收获会翻倍。",
      "",
      "读完这本后，如果你想顺着继续学，我还为你配了 2 本最衔接的延伸阅读放在下方书单里：",
    ].join("\n");

    const recommendations: LibrarianRecommendation[] = selected.map((b, idx) => ({
      slug: b.slug,
      title: b.title,
      category: b.category,
      difficulty: b.difficulty,
      readMinutes: b.readMinutes,
      stepLabel: idx === 0 ? "当前精读" : `延伸第 ${idx} 本`,
      reason:
        idx === 0
          ? `你正在关注的重点资料，建议直接先用里面的提示词模板实战一遍。`
          : `与《${focusBook.title}》高度互补，${b.subtitle}。`,
    }));

    return {
      reply,
      recommendations,
      suggestedListTitle: `围绕《${focusBook.title.slice(0, 12)}》的延伸书单`,
      providerMode: "mock",
    };
  }

  // Case 2: Detect best matching intent rules
  const matchedRules = INTENT_RULES.map((rule) => {
    const hits = rule.keywords.filter((kw) => queryLower.includes(kw)).length;
    return { rule, hits };
  })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const primaryRule =
    matchedRules.length > 0
      ? matchedRules[0].rule
      : INTENT_RULES.find((r) => r.id === "beginner")!;

  const bookMap = new Map(books.map((b) => [b.slug, b]));
  const pickedMap = new Map<string, { book: Book; reason: string }>();

  // 1) Score all books dynamically first so newly added Admin books also get discovered!
  const dynamicallyScored = books
    .map((book) => ({ book, score: scoreBookForQuery(book, queryLower) }))
    .filter((x) => x.score >= 8)
    .sort((a, b) => b.score - a.score);

  // Combine rule-preferred books + dynamic high-score hits (e.g., if user asks about both PPT and Excel, or newly added books)
  for (const hit of matchedRules.slice(0, 2)) {
    for (const slug of hit.rule.preferredSlugs) {
      const book = bookMap.get(slug);
      if (book && !pickedMap.has(book.slug)) {
        const dynScore = scoreBookForQuery(book, queryLower);
        if (dynScore >= 6 || hit === matchedRules[0]) {
          pickedMap.set(book.slug, {
            book,
            reason: `契合「${hit.rule.label}」需求：${book.subtitle}`,
          });
        }
      }
      if (pickedMap.size >= 4) break;
    }
    if (pickedMap.size >= 4) break;
  }

  for (const dyn of dynamicallyScored) {
    if (!pickedMap.has(dyn.book.slug) && pickedMap.size < 4) {
      pickedMap.set(dyn.book.slug, {
        book: dyn.book,
        reason: `与你的提问高度相关：${dyn.book.subtitle}`,
      });
    }
  }

  // Fallback fill from primary rule if fewer than 3 books picked
  for (const slug of primaryRule.preferredSlugs) {
    const book = bookMap.get(slug);
    if (book && !pickedMap.has(book.slug) && pickedMap.size < 4) {
      pickedMap.set(book.slug, {
        book,
        reason: `${book.subtitle}（适合${book.audience.slice(0, 24)}）`,
      });
    }
  }

  // Order picked books gently from easier difficulty to efficiency
  const diffOrder: Record<Book["difficulty"], number> = {
    zero: 0,
    workplace: 1,
    efficiency: 2,
  };

  const finalBooks = Array.from(pickedMap.values())
    .sort((a, b) => diffOrder[a.book.difficulty] - diffOrder[b.book.difficulty])
    .slice(0, 4);

  const totalMinutes = finalBooks.reduce(
    (sum, item) => sum + item.book.readMinutes,
    0
  );

  const recommendations: LibrarianRecommendation[] = finalBooks.map(
    (item, index) => ({
      slug: item.book.slug,
      title: item.book.title,
      category: item.book.category,
      difficulty: item.book.difficulty,
      readMinutes: item.book.readMinutes,
      stepLabel: buildStepLabel(index),
      reason: item.reason,
    })
  );

  const reply = [
    primaryRule.intro,
    "",
    `这份书单共 ${recommendations.length} 篇精选，全部免费开放，总阅读时长约 ${totalMinutes} 分钟，已经按「先易后难」的顺序帮你排好了。`,
    "",
    primaryRule.closingTip,
    "点击下方任意卡片即可直接阅读并复制提示词模板；如果想留着慢慢看，也可以点「一键保存为我的学习书单」。",
  ].join("\n");

  return {
    reply,
    recommendations,
    suggestedListTitle: primaryRule.listTitle,
    providerMode: "mock",
  };
}

/**
 * Optional real LLM adapter (OpenAI-compatible endpoint such as OpenAI / DeepSeek / Moonshot / SiliconFlow)
 * Activated automatically when AI_PROVIDER=openai and OPENAI_API_KEY is configured in .env.local.
 */
async function callOpenAICompatible(
  input: LibrarianInput
): Promise<LibrarianResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (
    process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"
  ).replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const catalogBrief = input.books
    .map(
      (b) =>
        `- slug: "${b.slug}" | 标题: "${b.title}" | 分类: "${CATEGORY_META[b.category].label}" | 简介: "${b.subtitle}" | 适合: "${b.audience}"`
    )
    .join("\n");

  const systemPrompt = `你是「AI 图书馆」的专属 AI 馆员，面向零基础小白和职场入门人士，说话温和、通俗、接地气，不讲晦涩代码术语。
请根据用户的问题，从以下馆藏列表中挑选 3 到 4 本最合适的书，按学习顺序排列，并返回严格 JSON（不要加 markdown 代码块）：
{
  "reply": "给读者的导读建议（120-260字，分2-3段，自然亲切）",
  "suggestedListTitle": "一个简短贴切的书单标题（15字以内）",
  "recommendations": [
    { "slug": "必须严格来自馆藏列表的slug", "stepLabel": "第 1 步 · 先看这本", "reason": "一句话推荐理由" }
  ]
}

当前馆藏列表：
${catalogBrief}`;

  const userPrompt = input.focusBook
    ? `读者正在阅读《${input.focusBook.title}》（slug: ${input.focusBook.slug}），他提问：${input.message}`
    : input.message;

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;

    const parsed = JSON.parse(raw) as {
      reply?: string;
      suggestedListTitle?: string;
      recommendations?: Array<{
        slug: string;
        stepLabel?: string;
        reason?: string;
      }>;
    };

    const bookMap = new Map(input.books.map((b) => [b.slug, b]));
    const recs: LibrarianRecommendation[] = (parsed.recommendations || [])
      .map((item, idx) => {
        const book = bookMap.get(item.slug);
        if (!book) return null;
        return {
          slug: book.slug,
          title: book.title,
          category: book.category,
          difficulty: book.difficulty,
          readMinutes: book.readMinutes,
          stepLabel: item.stepLabel || buildStepLabel(idx),
          reason: item.reason || book.subtitle,
        };
      })
      .filter((x): x is LibrarianRecommendation => x !== null);

    if (!parsed.reply || recs.length === 0) return null;

    return {
      reply: parsed.reply,
      recommendations: recs,
      suggestedListTitle: parsed.suggestedListTitle || "AI 馆员定制书单",
      providerMode: "openai",
    };
  } catch {
    return null;
  }
}

/**
 * Optional Google Gemini API adapter.
 * Activated automatically when AI_PROVIDER=gemini and GEMINI_API_KEY is configured in .env.local.
 */
async function callGeminiProvider(
  input: LibrarianInput
): Promise<LibrarianResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const catalogBrief = input.books
    .map(
      (b) =>
        `- slug: "${b.slug}" | 标题: "${b.title}" | 简介: "${b.subtitle}" | 适合: "${b.audience}"`
    )
    .join("\n");

  const prompt = `你是「AI 图书馆」的 AI 馆员，面向零基础小白与职场入门读者，语气亲切、讲大白话。
请根据读者需求，从下列馆藏挑选 3 到 4 本按学习顺序推荐，仅返回 JSON：
{"reply":"导读建议","suggestedListTitle":"书单名","recommendations":[{"slug":"馆藏slug","stepLabel":"第 1 步","reason":"推荐理由"}]}

馆藏列表：
${catalogBrief}

读者提问：${input.focusBook ? `（正在看《${input.focusBook.title}》）` : ""}${input.message}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.5,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;

    const parsed = JSON.parse(raw) as {
      reply?: string;
      suggestedListTitle?: string;
      recommendations?: Array<{
        slug: string;
        stepLabel?: string;
        reason?: string;
      }>;
    };

    const bookMap = new Map(input.books.map((b) => [b.slug, b]));
    const recs: LibrarianRecommendation[] = (parsed.recommendations || [])
      .map((item, idx) => {
        const book = bookMap.get(item.slug);
        if (!book) return null;
        return {
          slug: book.slug,
          title: book.title,
          category: book.category,
          difficulty: book.difficulty,
          readMinutes: book.readMinutes,
          stepLabel: item.stepLabel || buildStepLabel(idx),
          reason: item.reason || book.subtitle,
        };
      })
      .filter((x): x is LibrarianRecommendation => x !== null);

    if (!parsed.reply || recs.length === 0) return null;

    return {
      reply: parsed.reply,
      recommendations: recs,
      suggestedListTitle: parsed.suggestedListTitle || "AI 馆员定制书单",
      providerMode: "gemini",
    };
  } catch {
    return null;
  }
}

export function getActiveProviderMode(): "mock" | "openai" | "gemini" {
  const mode = (process.env.AI_PROVIDER || "mock").toLowerCase();
  if (mode === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (mode === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  return "mock";
}

export async function askLibrarian(
  input: LibrarianInput
): Promise<LibrarianResult> {
  const mode = getActiveProviderMode();

  if (mode === "openai") {
    const result = await callOpenAICompatible(input);
    if (result) return result;
  } else if (mode === "gemini") {
    const result = await callGeminiProvider(input);
    if (result) return result;
  }

  return buildMockResponse(input);
}
