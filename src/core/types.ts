// AI Visibility Optimizer - Core Types

export interface AIOConfig {
  siteId?: string;
  apiKey?: string;
  verbose?: boolean;
  outputFormat?: 'json' | 'text' | 'html';
}

export interface AnalyzeOptions {
  checkRobots?: boolean;
  checkLlmsTxt?: boolean;
  checkAgentsJson?: boolean;
  checkSchema?: boolean;
  checkOpenGraph?: boolean;
  checkTwitterCards?: boolean;
  checkContent?: boolean;
  checkTechnical?: boolean;
  timeout?: number;
}

export interface AICrawler {
  name: string;
  company: string;
  userAgent: string;
  purpose: 'search' | 'training' | 'live-retrieval' | 'ads';
  ipRanges?: string[];
  docsUrl: string;
}

export interface RobotsAnalysis {
  exists: boolean;
  content: string;
  aiCrawlers: {
    crawler: string;
    allowed: boolean;
    paths: string[];
  }[];
  sitemap: boolean;
  sitemapUrl?: string;
  issues: string[];
  recommendations: string[];
}

export interface LlmsTxtAnalysis {
  exists: boolean;
  valid: boolean;
  content?: string;
  sections: {
    title: string;
    links: number;
  }[];
  issues: string[];
  recommendations: string[];
}

export interface AgentsJsonAnalysis {
  exists: boolean;
  valid: boolean;
  content?: any;
  hasSiteInfo: boolean;
  hasAiContent: boolean;
  hasCapabilities: boolean;
  issues: string[];
  recommendations: string[];
}

export interface ContentSignalAnalysis {
  exists: boolean;
  aiTrain?: boolean;
  search?: boolean;
  aiInput?: boolean;
}

export interface SchemaAnalysis {
  exists: boolean;
  types: string[];
  valid: boolean;
  coverage: number;
  errors: string[];
  data: any[];
}

export interface OpenGraphAnalysis {
  exists: boolean;
  title: boolean;
  description: boolean;
  image: boolean;
  url: boolean;
  type: boolean;
  siteName: boolean;
  completeness: number;
  data: Record<string, string>;
}

export interface TwitterCardAnalysis {
  exists: boolean;
  card: boolean;
  title: boolean;
  description: boolean;
  image: boolean;
  completeness: number;
  data: Record<string, string>;
}

export interface SemanticHtmlAnalysis {
  hasMain: boolean;
  hasArticle: boolean;
  hasNav: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  hasSection: boolean;
  headingHierarchy: boolean;
  headingCount: number;
  ariaLabels: number;
  imagesWithAlt: number;
  imagesWithoutAlt: number;
  score: number;
}

export interface ContentQualityAnalysis {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  readabilityScore: number;
  hasAuthor: boolean;
  hasDate: boolean;
  hasSources: boolean;
  hasDefinitions: boolean;
  hasExamples: boolean;
  hasStructuredData: boolean;
  eeat: {
    expertise: number;
    experience: number;
    authority: number;
    trust: number;
    total: number;
  };
  aiFriendliness: number;
}

export interface TechnicalAnalysis {
  https: boolean;
  mobile: boolean;
  pageSize: number;
  loadTime: number;
  hasViewport: boolean;
  hasCharset: boolean;
  hasLang: boolean;
  score: number;
}

export interface PageAnalysis {
  url: string;
  timestamp: string;
  title: string;
  description: string;
  robots: RobotsAnalysis;
  llmsTxt: LlmsTxtAnalysis;
  agentsJson: AgentsJsonAnalysis;
  contentSignal: ContentSignalAnalysis;
  schema: SchemaAnalysis;
  openGraph: OpenGraphAnalysis;
  twitterCards: TwitterCardAnalysis;
  semanticHtml: SemanticHtmlAnalysis;
  contentQuality: ContentQualityAnalysis;
  technical: TechnicalAnalysis;
  score: AIScore;
  issues: Issue[];
  recommendations: Recommendation[];
}

export interface AIScore {
  total: number;
  crawlerAccess: number;
  structuredData: number;
  contentQuality: number;
  technical: number;
  breakdown: {
    robotsTxt: number;
    llmsTxt: number;
    agentsJson: number;
    schemaOrg: number;
    openGraph: number;
    semanticHtml: number;
    eeat: number;
    readability: number;
    aiFriendliness: number;
    pageSpeed: number;
    mobile: number;
    https: number;
  };
}

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface Issue {
  id: string;
  category: string;
  severity: IssueSeverity;
  title: string;
  description: string;
  location?: string;
  fix?: string;
}

export interface Recommendation {
  id: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  implementation: string;
}

export interface GenerateOptions {
  llmsTxt?: boolean;
  llmsFullTxt?: boolean;
  agentsJson?: boolean;
  schema?: boolean;
  robotsTxt?: boolean;
  markdown?: boolean;
  contentSignals?: boolean;
  outputDir: string;
}

export interface GeneratedFiles {
  llmsTxt?: string;
  llmsFullTxt?: string;
  agentsJson?: string;
  schemaJsonLd?: string;
  robotsTxt?: string;
  markdown?: string;
  nginxConfig?: string;
  apacheConfig?: string;
}
