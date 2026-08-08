```
    ___    _________  ______ 
   /   |  /  _/ ___/ / ___/ /  ___  __ _  ___
  / /| |  / / \__ \ / /__ /  / -_) /  ' \/ -_)
 /_/ |_/ /_/ /____/ \___//_/  \__//_/_/_/\__/ 
                                               
   🔍 Make Your Website Visible to AI 🔍
```

<div align="center">

# AISEO

### Stop Being Invisible to AI. Start Being Discoverable.

**ChatGPT** • **Gemini** • **Claude** • **Perplexity** • **Copilot**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://typescriptlang.org)

[Features](#-features) • [Install](#-install) • [Commands](#-commands) • [Dashboard](#-dashboard) • [API](#-api)

</div>

---

## The Problem

When someone asks ChatGPT *"find me a good tool"* or *"what's the best website for X"* — **does your site appear?**

Most websites don't. Because:

- ❌ `robots.txt` blocks AI crawlers
- ❌ No `llms.txt` file for LLMs
- ❌ Missing structured data
- ❌ No AI agent discovery file

## The Solution

**AISEO** analyzes your website, finds the problems, and fixes them automatically.

```bash
npm install -g aiseo
aiseo https://yoursite.com
```

Done. Your site is now visible to AI. 🎉

---

## 🤖 AI-Powered Analysis

Connect DeepSeek, OpenAI, or other AI providers for **intelligent insights**:

```bash
# Set API key (DeepSeek recommended - cheapest)
aiseo config --set DEEPSEEK_API_KEY=sk-...

# AI-powered deep analysis
aiseo ai-analyze https://yoursite.com

# AI-powered content generation
aiseo ai-generate https://yoursite.com --type llms-txt
```

**Supported AI Providers:**
| Provider | Model | Cost |
|----------|-------|------|
| **DeepSeek** | deepseek-chat | $0.14/1M tokens |
| OpenAI | gpt-4o-mini | $0.15/1M tokens |
| Anthropic | claude-3-haiku | $0.25/1M tokens |
| Google | gemini-pro | Free tier available |
| Mistral | mistral-small | $0.20/1M tokens |
| Groq | llama3-8b | Free tier available |

---

## ✨ Features

| | Feature | What it does |
|---|---------|--------------|
| 🔍 | **Deep Analysis** | Check robots.txt, llms.txt, agents.json, Schema.org |
| 📊 | **AI Score** | Get 0-100 visibility score |
| 🤖 | **15+ Crawlers** | GPTBot, ClaudeBot, PerplexityBot, and more |
| ⚡ | **Auto-Generate** | Create optimized files with one click |
| 📈 | **Monitoring** | Track visibility over time |
| 🔄 | **Compare** | Compare multiple websites |
| 🌐 | **Dashboard** | Beautiful web interface |
| 🔌 | **Plugins** | WordPress, Cloudflare, JS snippet |

---

## 📦 Install

```bash
npm install -g aiseo
```

Or from source:

```bash
git clone https://github.com/sdkh732/aiseo.git
cd aiseo
npm install
npm run build
npm link
```

---

## 🎯 Commands

### Analyze

```bash
# Quick check
aiseo quick https://example.com

# Full analysis
aiseo analyze https://example.com

# JSON output
aiseo analyze https://example.com --json
```

```
📊 Overall Score: 72/100

┌─────────────────────┬──────────┬─────────┐
│ Category            │ Score    │ Status  │
├─────────────────────┼──────────┼─────────┤
│ AI Crawler Access   │ 85/100   │ ✅      │
│ Structured Data     │ 60/100   │ ⚠️      │
│ Content Quality     │ 70/100   │ ✅      │
│ Technical           │ 95/100   │ ✅      │
└─────────────────────┴──────────┴─────────┘
```

### Generate

```bash
# Generate all optimized files
aiseo generate https://example.com --all

# Specific files only
aiseo generate https://example.com --llms --schema
```

**Output files:**
```
✅ llms.txt           — LLM-friendly content
✅ .well-known/agents.json — AI agent discovery
✅ schema.jsonld      — Schema.org markup
✅ robots.txt         — Optimized for AI
```

### Monitor

```bash
# Hourly monitoring
aiseo monitor https://example.com

# Every 5 minutes
aiseo monitor https://example.com --interval 300

# View history
aiseo history
```

### Compare

```bash
aiseo compare https://site1.com https://site2.com https://site3.com
```

```
┌────────────────────┬──────────┬──────────┬─────────┐
│ URL                │ Score    │ Issues   │ Status  │
├────────────────────┼──────────┼──────────┼─────────┤
│ https://site1.com  │ 85/100   │ 2        │ ✅      │
│ https://site2.com  │ 62/100   │ 5        │ ⚠️      │
│ https://site3.com  │ 45/100   │ 8        │ ❌      │
└────────────────────┴──────────┴──────────┴─────────┘

🏆 Best: https://site1.com (85/100)
```

---

## 🌐 Dashboard

```bash
aiseo dashboard
```

Open `http://localhost:3000`:

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│     🔍 AI Visibility Optimizer                          │
│                                                         │
│     ┌─────────────────────────────────┐                 │
│     │  https://example.com    [Analyze]│                 │
│     └─────────────────────────────────┘                 │
│                                                         │
│         ┌─────────┐                                     │
│         │   72    │    AI Crawler:  85  ✅               │
│         │  /100   │    Data:        60  ⚠️               │
│         │         │    Content:     70  ✅               │
│         └─────────┘    Technical:   95  ✅               │
│                                                         │
│     [📥 Generate Files]  [📈 Start Monitor]             │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🤖 AI Commands

### AI-Powered Analysis

```bash
# Set API key first
aiseo config --set DEEPSEEK_API_KEY=sk-...

# Run AI analysis
aiseo ai-analyze https://example.com
```

**Output:**
```
🤖 AI-Powered Analysis (deepseek/deepseek-chat)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 Standard Score: 72/100
🤖 AI Score: 85/100

📝 Summary:
   This website has good technical SEO but lacks AI-specific 
   files. Adding llms.txt would significantly improve visibility.

🔑 Keywords:
   web development, api, documentation

💡 AI Visibility Tips:
   • Add llms.txt with curated documentation links
   • Implement Schema.org Article markup
   • Create .well-known/agents.json for AI discovery
   • Add FAQ section for AI citation
   • Use shorter paragraphs for better AI parsing

📖 Readability:
   Content is well-structured but could benefit from more 
   headings and bullet points for AI consumption.

📌 Missing Topics:
   • API documentation
   • Getting started guide
   • Pricing information
```

### AI Content Generation

```bash
# Generate llms.txt with AI
aiseo ai-generate https://example.com --type llms-txt

# Get improvement suggestions
aiseo ai-generate https://example.com --type suggestions
```

---

## 🔌 Plugins

### JavaScript (Any Website)

```html
<script src="https://cdn.aiseo.dev/snippet.js" data-auto-optimize="true"></script>
```

### WordPress

```bash
cp plugins/wordpress/aiseo.php wp-content/plugins/
# Activate in WP Admin → Plugins
```

### Cloudflare Worker

```bash
cd plugins/cloudflare-worker
wrangler deploy
```

---

## 📖 API

```typescript
import { Analyzer, Generator, Monitor } from 'aiseo';

// Analyze
const analyzer = new Analyzer();
const result = await analyzer.analyze('https://example.com');
console.log(result.score.total); // 72

// Generate
const generator = new Generator({
  siteName: 'My Site',
  siteUrl: 'https://example.com',
  siteDescription: 'A great website'
});

await generator.generate(result, {
  llmsTxt: true,
  agentsJson: true,
  outputDir: './output'
});

// Monitor
const monitor = new Monitor({
  url: 'https://example.com',
  interval: 3600000,
  onAlert: (alert) => console.log(alert.message)
});

await monitor.start();
```

---

## 🤖 Supported AI Engines

| Engine | Crawlers | |
|--------|----------|--|
| ChatGPT | `GPTBot` `OAI-SearchBot` | ✅ |
| Claude | `ClaudeBot` `Claude-Web` | ✅ |
| Gemini | `Google-Extended` | ✅ |
| Perplexity | `PerplexityBot` | ✅ |
| Meta AI | `Meta-ExternalAgent` | ✅ |
| Copilot | `Bingbot` | ✅ |

---

## 📊 How Scoring Works

```
AI Score (0-100)
│
├── 25% Crawler Access
│   ├── robots.txt allows AI?
│   ├── llms.txt exists?
│   └── agents.json exists?
│
├── 25% Structured Data
│   ├── Schema.org JSON-LD
│   ├── Open Graph tags
│   └── Semantic HTML
│
├── 30% Content Quality
│   ├── E-E-A-T signals
│   ├── Readability
│   └── AI-friendliness
│
└── 20% Technical
    ├── HTTPS
    ├── Mobile-friendly
    └── Page speed
```

---

## 📁 Generated Files

| File | Purpose |
|------|---------|
| `llms.txt` | Curated overview for LLMs |
| `llms-full.txt` | Full content for large contexts |
| `.well-known/agents.json` | AI agent discovery |
| `schema.jsonld` | Structured data for search |
| `robots.txt` | Optimized crawler rules |

---

## 🛠️ Built With

- **TypeScript** — Type-safe code
- **Commander.js** — CLI framework
- **Express** — Web dashboard
- **Cheerio** — HTML parsing
- **Axios** — HTTP client

---

## 📄 License

MIT — Use it however you want.

---

<div align="center">

**If this helped you, give it a ⭐**

[Report Bug](https://github.com/sdkh732/aiseo/issues) • [Request Feature](https://github.com/sdkh732/aiseo/issues)

</div>
