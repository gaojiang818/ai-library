# AI 图书馆（AI Library）

面向 **零基础小白** 与 **职场入门人士** 的免费 AI 学习图书馆。不讲晦涩代码术语，用大白话导读、拿来即用的提示词模板与 **AI 馆员智能推荐**，帮普通人轻松上手 AI。

## 核心功能（V1 全免费引流版）

- **精选馆藏书架（`/`）**：内置 17 篇面向零基础与职场高频场景的实用指南（AI 通识入门、万能提问公式、周报邮件、PPT、Excel 表格、会议纪要、小红书/公众号去 AI 味文案、AI 配图、HR/行政/销售/学习场景、零代码 AI 助手与个人知识库），支持多维筛选与实时搜索。
- **AI 馆员对话与智能推荐（`/librarian`）**：用自然语言说出你的职业或日常痛点，AI 馆员结合真实馆藏给出学习建议、按先后顺序排列的推荐书单，并支持**一键保存为个人学习书单**。
  - **开箱即用**：默认内置「本地智能演示引擎」，不填任何 API Key 即可跑通完整交互。
  - **随时接入真实大模型**：已预留 OpenAI 兼容接口（支持 OpenAI / DeepSeek / Moonshot / 硅基流动等）与 Google Gemini 适配器，配置 `.env.local` 即可无缝切换。
- **沉浸式导读与一键复制提示词（`/books/[slug]`）**：每篇资料包含核心收获、章节导览、实战长文与可一键复制套用的提示词模板，支持收藏与个人笔记。
- **系统学习路线（`/paths`）**：内置 3 条零基础与职场提效路线，自动同步你在 AI 馆员中保存的专属书单，并实时统计阅读完成度。
- **我的书架（`/shelf`）**：管理「想读 / 在读 / 已读完」状态与个人实操笔记，数据全部持久化在本地 SQLite 数据库中。
- **馆长书目管理（`/admin`）**：可直接在页面上架/删除新书目；后台与数据库已提前预留 `access_tier`（未来会员分级）与 `affiliate_url`（延伸资源外链），待积累首批读者后可平滑开启商业化会员体系。

## 本地快速启动（自己电脑运行）

### 环境要求
- Node.js 20 或 22+（推荐 LTS 版本）

### 安装与运行
```bash
# 1. 克隆仓库到本地
git clone https://github.com/gaojiang818/ai-library.git
cd ai-library

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器
npm run dev
```

启动后在浏览器打开 `http://localhost:3000` 即可使用。首次启动会自动在 `data/ai-library.db` 初始化本地 SQLite 数据库并灌入 17 篇精选馆藏和 3 条学习路线。

## 后续接入真实大模型 API（可选）

复制环境变量模板并填写你的 API Key：

```bash
cp .env.example .env.local
```

在 `.env.local` 中修改：
- 使用 OpenAI / DeepSeek 等兼容接口：设置 `AI_PROVIDER=openai`、`OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL`。
- 使用 Google Gemini：设置 `AI_PROVIDER=gemini`、`GEMINI_API_KEY`、`GEMINI_MODEL`。

重启 `npm run dev` 后，「AI 馆员」页面会自动切换为真实大模型模式。

## 技术栈

- **全栈框架**：Next.js (App Router) + React + TypeScript
- **样式**：Vanilla CSS（温暖独立书馆编辑风设计系统）
- **数据库**：SQLite (`better-sqlite3`)
- **图标**：`lucide-react`
