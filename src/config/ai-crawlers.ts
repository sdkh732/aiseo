// AI Crawlers Database - Comprehensive list of AI web crawlers

import { AICrawler } from '../core/types';

export const AI_CRAWLERS: AICrawler[] = [
  // OpenAI Crawlers
  {
    name: 'GPTBot',
    company: 'OpenAI',
    userAgent: 'GPTBot',
    purpose: 'training',
    docsUrl: 'https://platform.openai.com/docs/gptbot'
  },
  {
    name: 'OAI-SearchBot',
    company: 'OpenAI',
    userAgent: 'OAI-SearchBot',
    purpose: 'search',
    docsUrl: 'https://platform.openai.com/docs/gptbot'
  },
  {
    name: 'ChatGPT-User',
    company: 'OpenAI',
    userAgent: 'ChatGPT-User',
    purpose: 'live-retrieval',
    docsUrl: 'https://platform.openai.com/docs/gptbot'
  },
  {
    name: 'OAI-AdsBot',
    company: 'OpenAI',
    userAgent: 'OAI-AdsBot',
    purpose: 'ads',
    docsUrl: 'https://platform.openai.com/docs/gptbot'
  },

  // Google Crawlers
  {
    name: 'Google-Extended',
    company: 'Google',
    userAgent: 'Google-Extended',
    purpose: 'training',
    docsUrl: 'https://developers.google.com/search/docs/crawling-indexing/overview-google-crawlers'
  },
  {
    name: 'GoogleOther',
    company: 'Google',
    userAgent: 'GoogleOther',
    purpose: 'training',
    docsUrl: 'https://developers.google.com/search/docs/crawling-indexing/overview-google-crawlers'
  },
  {
    name: 'Googlebot',
    company: 'Google',
    userAgent: 'Googlebot',
    purpose: 'search',
    docsUrl: 'https://developers.google.com/search/docs/crawling-indexing/overview-google-crawlers'
  },

  // Anthropic Crawlers
  {
    name: 'ClaudeBot',
    company: 'Anthropic',
    userAgent: 'ClaudeBot',
    purpose: 'training',
    docsUrl: 'https://docs.anthropic.com'
  },
  {
    name: 'Claude-Web',
    company: 'Anthropic',
    userAgent: 'Claude-Web',
    purpose: 'live-retrieval',
    docsUrl: 'https://docs.anthropic.com'
  },
  {
    name: 'Anthropic-AI',
    company: 'Anthropic',
    userAgent: 'Anthropic-AI',
    purpose: 'training',
    docsUrl: 'https://docs.anthropic.com'
  },

  // Perplexity Crawlers
  {
    name: 'PerplexityBot',
    company: 'Perplexity',
    userAgent: 'PerplexityBot',
    purpose: 'search',
    docsUrl: 'https://docs.perplexity.ai'
  },

  // Meta Crawlers
  {
    name: 'Meta-ExternalAgent',
    company: 'Meta',
    userAgent: 'Meta-ExternalAgent',
    purpose: 'training',
    docsUrl: 'https://developers.facebook.com/docs/sharing/bot'
  },
  {
    name: 'FacebookBot',
    company: 'Meta',
    userAgent: 'FacebookBot',
    purpose: 'search',
    docsUrl: 'https://developers.facebook.com/docs/sharing/bot'
  },

  // Amazon Crawlers
  {
    name: 'Amazonbot',
    company: 'Amazon',
    userAgent: 'Amazonbot',
    purpose: 'training',
    docsUrl: 'https://developer.amazon.com/amazonbot'
  },

  // ByteDance Crawlers
  {
    name: 'Bytespider',
    company: 'ByteDance',
    userAgent: 'Bytespider',
    purpose: 'training',
    docsUrl: 'https://bytedance.com'
  },

  // Cohere Crawlers
  {
    name: 'Cohere-ai',
    company: 'Cohere',
    userAgent: 'Cohere-ai',
    purpose: 'training',
    docsUrl: 'https://cohere.com'
  },

  // Common Crawl
  {
    name: 'CCBot',
    company: 'Common Crawl',
    userAgent: 'CCBot',
    purpose: 'training',
    docsUrl: 'https://commoncrawl.org'
  },

  // DeepSeek Crawlers
  {
    name: 'DeepSeekBot',
    company: 'DeepSeek',
    userAgent: 'DeepSeekBot',
    purpose: 'search',
    docsUrl: 'https://platform.deepseek.com'
  },
  {
    name: 'DeepSeek-Web',
    company: 'DeepSeek',
    userAgent: 'DeepSeek-Web',
    purpose: 'live-retrieval',
    docsUrl: 'https://platform.deepseek.com'
  },

  // Mistral Crawlers
  {
    name: 'MistralAI-User',
    company: 'Mistral AI',
    userAgent: 'MistralAI-User',
    purpose: 'search',
    docsUrl: 'https://docs.mistral.ai'
  },

  // Groq Crawlers
  {
    name: 'GroqBot',
    company: 'Groq',
    userAgent: 'GroqBot',
    purpose: 'search',
    docsUrl: 'https://console.groq.com'
  },

  // Bing Crawlers
  {
    name: 'Bingbot',
    company: 'Microsoft',
    userAgent: 'Bingbot',
    purpose: 'search',
    docsUrl: 'https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0'
  },
  {
    name: 'msnbot',
    company: 'Microsoft',
    userAgent: 'msnbot',
    purpose: 'search',
    docsUrl: 'https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0'
  }
];

export function getCrawlerByUserAgent(userAgent: string): AICrawler | undefined {
  return AI_CRAWLERS.find(c => 
    userAgent.toLowerCase().includes(c.userAgent.toLowerCase())
  );
}

export function isAICrawler(userAgent: string): boolean {
  return AI_CRAWLERS.some(c => 
    userAgent.toLowerCase().includes(c.userAgent.toLowerCase())
  );
}

export function getCrawlerNames(): string[] {
  return AI_CRAWLERS.map(c => c.userAgent);
}
