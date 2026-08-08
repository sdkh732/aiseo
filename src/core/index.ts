// AI Visibility Optimizer - Core Module

export { Analyzer } from './analyzer';
export { WebCrawler } from './crawler';
export * from './types';

// Re-export analyzers
export { analyzeRobotsTxt, parseRobotsTxt, generateOptimizedRobotsTxt } from '../modules/ai-crawler/robots-analyzer';
export { analyzeLlmsTxt, parseLlmsTxt, generateLlmsTxt, generateLlmsFullTxt } from '../modules/ai-crawler/llms-analyzer';
export { analyzeAgentsJson, generateAgentsJson } from '../modules/ai-crawler/agents-analyzer';
export {
  analyzeSchema,
  analyzeOpenGraph,
  analyzeTwitterCards,
  analyzeSemanticHtml,
  generateArticleSchema,
  generateProductSchema,
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateFAQSchema,
  generateBreadcrumbSchema
} from '../modules/structured-data/schema-analyzer';
export { analyzeContentQuality, getReadabilityLevel, getContentSuggestions } from '../modules/content-quality/content-analyzer';

// Re-export generator
export { Generator } from '../modules/generator/file-generator';
export type { GeneratorConfig } from '../modules/generator/file-generator';

// Re-export monitor
export { Monitor } from '../modules/monitor/monitor';
export type { MonitorConfig, MonitorReport, Alert } from '../modules/monitor/monitor';

// Re-export AI crawlers config
export { AI_CRAWLERS, getCrawlerByUserAgent, isAICrawler, getCrawlerNames } from '../config/ai-crawlers';
