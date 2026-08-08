// Main Analyzer - Orchestrates all analysis modules

import { WebCrawler, CrawlResult } from '../core/crawler';
import { PageAnalysis, AIScore, Issue, Recommendation, AnalyzeOptions } from '../core/types';
import { analyzeRobotsTxt } from '../modules/ai-crawler/robots-analyzer';
import { analyzeLlmsTxt } from '../modules/ai-crawler/llms-analyzer';
import { analyzeAgentsJson } from '../modules/ai-crawler/agents-analyzer';
import { analyzeSchema, analyzeOpenGraph, analyzeTwitterCards, analyzeSemanticHtml } from '../modules/structured-data/schema-analyzer';
import { analyzeContentQuality, getContentSuggestions } from '../modules/content-quality/content-analyzer';

export class Analyzer {
  private crawler: WebCrawler;

  constructor() {
    this.crawler = new WebCrawler();
  }

  async analyze(url: string, options?: AnalyzeOptions): Promise<PageAnalysis> {
    const opts = {
      checkRobots: true,
      checkLlmsTxt: true,
      checkAgentsJson: true,
      checkSchema: true,
      checkOpenGraph: true,
      checkTwitterCards: true,
      checkContent: true,
      checkTechnical: true,
      timeout: 30000,
      ...options
    };

    // Fetch main page
    const result = await this.crawler.fetch(url);

    // Fetch robots.txt, llms.txt, agents.json in parallel
    const [robotsContent, llmsContent, agentsContent] = await Promise.all([
      opts.checkRobots ? this.crawler.fetchRobotsTxt(url) : null,
      opts.checkLlmsTxt ? this.crawler.fetchLlmsTxt(url) : null,
      opts.checkAgentsJson ? this.crawler.fetchAgentsJson(url) : null
    ]);

    // Check Content-Signal header
    const contentSignal = this.analyzeContentSignal(result.headers);

    // Run analyses
    const robots = analyzeRobotsTxt(robotsContent);
    const llmsTxt = analyzeLlmsTxt(llmsContent);
    const agentsJson = analyzeAgentsJson(agentsContent);
    const schema = analyzeSchema(result.$);
    const openGraph = analyzeOpenGraph(result.$);
    const twitterCards = analyzeTwitterCards(result.$);
    const semanticHtml = analyzeSemanticHtml(result.$);
    const contentQuality = analyzeContentQuality(result.$, url);
    const technical = this.analyzeTechnical(result);

    // Extract page info
    const title = this.crawler.extractTitle(result.$);
    const description = this.crawler.extractDescription(result.$);

    // Calculate score
    const score = this.calculateScore({
      robots,
      llmsTxt,
      agentsJson,
      schema,
      openGraph,
      semanticHtml,
      contentQuality,
      technical,
      contentSignal
    });

    // Collect issues
    const issues = this.collectIssues({
      robots,
      llmsTxt,
      agentsJson,
      schema,
      openGraph,
      twitterCards,
      semanticHtml,
      contentQuality,
      technical,
      contentSignal
    });

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      robots,
      llmsTxt,
      agentsJson,
      schema,
      openGraph,
      twitterCards,
      semanticHtml,
      contentQuality,
      technical,
      contentSignal
    });

    return {
      url,
      timestamp: new Date().toISOString(),
      title,
      description,
      robots,
      llmsTxt,
      agentsJson,
      contentSignal,
      schema,
      openGraph,
      twitterCards,
      semanticHtml,
      contentQuality,
      technical,
      score,
      issues,
      recommendations
    };
  }

  private analyzeContentSignal(headers: Record<string, string>): any {
    const signal = headers['content-signal'] || headers['x-content-signal'];
    
    if (!signal) {
      return { exists: false };
    }

    const aiTrain = signal.includes('ai-train=yes');
    const search = signal.includes('search=yes');
    const aiInput = signal.includes('ai-input=yes');

    return {
      exists: true,
      aiTrain,
      search,
      aiInput
    };
  }

  private analyzeTechnical(result: CrawlResult): any {
    const $ = result.$;
    
    const https = result.url.startsWith('https://');
    const mobile = $('meta[name="viewport"]').length > 0;
    const pageSize = result.html.length;
    const loadTime = result.loadTime;
    const hasViewport = $('meta[name="viewport"]').length > 0;
    const hasCharset = $('meta[charset]').length > 0 || $('meta[http-equiv="Content-Type"]').length > 0;
    const hasLang = $('html[lang]').length > 0;

    let score = 0;
    if (https) score += 25;
    if (mobile) score += 25;
    if (pageSize < 5000000) score += 15; // Less than 5MB
    if (loadTime < 3000) score += 20; // Less than 3 seconds
    if (hasViewport) score += 5;
    if (hasCharset) score += 5;
    if (hasLang) score += 5;

    return {
      https,
      mobile,
      pageSize,
      loadTime,
      hasViewport,
      hasCharset,
      hasLang,
      score: Math.min(100, score)
    };
  }

  private calculateScore(data: any): AIScore {
    const {
      robots,
      llmsTxt,
      agentsJson,
      schema,
      openGraph,
      semanticHtml,
      contentQuality,
      technical,
      contentSignal
    } = data;

    // Crawler Access Score (25%)
    let crawlerAccess = 0;
    if (robots.exists) {
      const allowedCrawlers = robots.aiCrawlers.filter((c: any) => c.allowed).length;
      const totalCrawlers = robots.aiCrawlers.length;
      crawlerAccess = (allowedCrawlers / totalCrawlers) * 100;
    }
    if (llmsTxt.exists) crawlerAccess += 10;
    if (agentsJson.exists) crawlerAccess += 10;
    if (contentSignal.exists) crawlerAccess += 5;
    crawlerAccess = Math.min(100, crawlerAccess);

    // Structured Data Score (25%)
    let structuredData = 0;
    if (schema.exists) structuredData += 40;
    if (schema.valid) structuredData += 20;
    structuredData += (openGraph.completeness / 100) * 20;
    structuredData += (semanticHtml.score / 100) * 20;
    structuredData = Math.min(100, structuredData);

    // Content Quality Score (30%)
    let contentQualityScore = 0;
    contentQualityScore += (contentQuality.eeat.total / 100) * 30;
    contentQualityScore += (contentQuality.readabilityScore / 100) * 20;
    contentQualityScore += (contentQuality.aiFriendliness / 100) * 25;
    if (contentQuality.hasAuthor) contentQualityScore += 10;
    if (contentQuality.hasDate) contentQualityScore += 5;
    if (contentQuality.hasSources) contentQualityScore += 10;
    contentQualityScore = Math.min(100, contentQualityScore);

    // Technical Score (20%)
    const technicalScore = technical.score;

    // Total Score
    const total = Math.round(
      crawlerAccess * 0.25 +
      structuredData * 0.25 +
      contentQualityScore * 0.30 +
      technicalScore * 0.20
    );

    return {
      total,
      crawlerAccess: Math.round(crawlerAccess),
      structuredData: Math.round(structuredData),
      contentQuality: Math.round(contentQualityScore),
      technical: Math.round(technicalScore),
      breakdown: {
        robotsTxt: robots.exists ? 100 : 0,
        llmsTxt: llmsTxt.exists ? 100 : 0,
        agentsJson: agentsJson.exists ? 100 : 0,
        schemaOrg: schema.exists ? schema.coverage : 0,
        openGraph: openGraph.completeness,
        semanticHtml: semanticHtml.score,
        eeat: contentQuality.eeat.total,
        readability: contentQuality.readabilityScore,
        aiFriendliness: contentQuality.aiFriendliness,
        pageSpeed: technical.score,
        mobile: technical.mobile ? 100 : 0,
        https: technical.https ? 100 : 0
      }
    };
  }

  private collectIssues(data: any): Issue[] {
    const issues: Issue[] = [];
    const { robots, llmsTxt, agentsJson, schema, openGraph, twitterCards, semanticHtml, contentQuality, technical, contentSignal } = data;

    // Robots issues
    if (!robots.exists) {
      issues.push({
        id: 'robots-missing',
        category: 'AI Crawler Access',
        severity: 'high',
        title: 'robots.txt not found',
        description: 'Your site is missing a robots.txt file, which controls AI crawler access.',
        fix: 'Create a robots.txt file at your site root'
      });
    }

    // llms.txt issues
    if (!llmsTxt.exists) {
      issues.push({
        id: 'llms-txt-missing',
        category: 'AI Crawler Access',
        severity: 'high',
        title: 'llms.txt not found',
        description: 'Your site is missing an llms.txt file for LLM-friendly content.',
        fix: 'Create an llms.txt file with curated content for AI'
      });
    }

    // agents.json issues
    if (!agentsJson.exists) {
      issues.push({
        id: 'agents-json-missing',
        category: 'AI Crawler Access',
        severity: 'medium',
        title: 'agents.json not found',
        description: 'Your site is missing .well-known/agents.json for AI agent discovery.',
        fix: 'Create .well-known/agents.json with site information'
      });
    }

    // Schema issues
    if (!schema.exists) {
      issues.push({
        id: 'schema-missing',
        category: 'Structured Data',
        severity: 'high',
        title: 'No Schema.org markup found',
        description: 'Your page lacks JSON-LD structured data for AI understanding.',
        fix: 'Add Schema.org JSON-LD markup to your page'
      });
    }

    // Open Graph issues
    if (!openGraph.exists) {
      issues.push({
        id: 'og-missing',
        category: 'Structured Data',
        severity: 'medium',
        title: 'Open Graph tags missing',
        description: 'Your page lacks Open Graph metadata for social sharing.',
        fix: 'Add og:title, og:description, og:image tags'
      });
    }

    // Technical issues
    if (!technical.https) {
      issues.push({
        id: 'no-https',
        category: 'Technical',
        severity: 'critical',
        title: 'HTTPS not enabled',
        description: 'Your site does not use HTTPS, which is required for AI trust.',
        fix: 'Enable HTTPS on your site'
      });
    }

    if (!technical.mobile) {
      issues.push({
        id: 'no-mobile',
        category: 'Technical',
        severity: 'high',
        title: 'Mobile viewport not set',
        description: 'Your page lacks a mobile viewport meta tag.',
        fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">'
      });
    }

    // Content quality issues
    if (!contentQuality.hasAuthor) {
      issues.push({
        id: 'no-author',
        category: 'Content Quality',
        severity: 'medium',
        title: 'No author information',
        description: 'Your page lacks author attribution for E-E-A-T.',
        fix: 'Add author name and credentials'
      });
    }

    return issues;
  }

  private generateRecommendations(data: any): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const { robots, llmsTxt, agentsJson, schema, openGraph, semanticHtml, contentQuality, technical } = data;

    // High priority recommendations
    if (!llmsTxt.exists) {
      recommendations.push({
        id: 'create-llms-txt',
        category: 'AI Visibility',
        priority: 'high',
        title: 'Create llms.txt file',
        description: 'An llms.txt file helps AI models understand and index your content.',
        impact: 'Significantly improves AI discoverability',
        implementation: 'Create /llms.txt with site overview and links to key content'
      });
    }

    if (!schema.exists) {
      recommendations.push({
        id: 'add-schema',
        category: 'Structured Data',
        priority: 'high',
        title: 'Add Schema.org markup',
        description: 'Structured data helps AI understand your content type and context.',
        impact: 'Enables rich results and better AI comprehension',
        implementation: 'Add JSON-LD script with appropriate schema type'
      });
    }

    if (!agentsJson.exists) {
      recommendations.push({
        id: 'create-agents-json',
        category: 'AI Visibility',
        priority: 'medium',
        title: 'Create agents.json',
        description: 'agents.json enables AI agent discovery and capability definition.',
        impact: 'Helps AI agents understand how to interact with your site',
        implementation: 'Create /.well-known/agents.json with site info and capabilities'
      });
    }

    // Content recommendations
    if (contentQuality.eeat.total < 50) {
      recommendations.push({
        id: 'improve-eeat',
        category: 'Content Quality',
        priority: 'high',
        title: 'Improve E-E-A-T signals',
        description: 'Expertise, Experience, Authority, and Trust signals are weak.',
        impact: 'Critical for AI trust and ranking',
        implementation: 'Add author bio, credentials, sources, and contact information'
      });
    }

    if (contentQuality.aiFriendliness < 50) {
      recommendations.push({
        id: 'improve-ai-friendliness',
        category: 'Content Quality',
        priority: 'medium',
        title: 'Improve AI-friendliness',
        description: 'Content structure could be optimized for AI parsing.',
        impact: 'Better AI understanding and citation',
        implementation: 'Use clear headings, short paragraphs, lists, and definitions'
      });
    }

    return recommendations;
  }
}
