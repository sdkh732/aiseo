// Default Configuration for AI Visibility Optimizer

export const DEFAULT_CONFIG = {
  // Analysis settings
  analysis: {
    timeout: 30000,
    maxRedirects: 5,
    userAgent: 'Mozilla/5.0 (compatible; AIO-Optimizer/1.0; +https://aio-optimizer.com)',
    checkRobots: true,
    checkLlmsTxt: true,
    checkAgentsJson: true,
    checkSchema: true,
    checkOpenGraph: true,
    checkTwitterCards: true,
    checkContent: true,
    checkTechnical: true
  },

  // Score weights
  scoring: {
    crawlerAccess: 0.25,
    structuredData: 0.25,
    contentQuality: 0.30,
    technical: 0.20
  },

  // Thresholds
  thresholds: {
    minWordCount: 300,
    maxPageSize: 5000000, // 5MB
    maxLoadTime: 3000, // 3 seconds
    minReadabilityScore: 50,
    minEEATScore: 50,
    minAIFriendlinessScore: 50
  },

  // Output settings
  output: {
    defaultFormat: 'text',
    defaultDir: './aio-output',
    generateMarkdown: true,
    generateHtml: true,
    generateJson: true
  }
};

// Schema.org templates
export const SCHEMA_TEMPLATES = {
  article: {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': '',
    'description': '',
    'author': {
      '@type': 'Person',
      'name': ''
    },
    'datePublished': '',
    'dateModified': '',
    'image': '',
    'publisher': {
      '@type': 'Organization',
      'name': '',
      'logo': {
        '@type': 'ImageObject',
        'url': ''
      }
    }
  },
  product: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': '',
    'description': '',
    'brand': {
      '@type': 'Brand',
      'name': ''
    },
    'offers': {
      '@type': 'Offer',
      'price': '',
      'priceCurrency': 'USD',
      'availability': 'https://schema.org/InStock'
    }
  },
  organization: {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': '',
    'url': '',
    'logo': '',
    'sameAs': []
  },
  website: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': '',
    'url': '',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': '',
      'query-input': 'required name=search_term_string'
    }
  }
};

// AI Crawler user agents
export const AI_CRAWLER_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'Anthropic-AI',
  'PerplexityBot',
  'Google-Extended',
  'GoogleOther',
  'Meta-ExternalAgent',
  'Amazonbot',
  'Bytespider',
  'Cohere-ai',
  'CCBot'
];

// Content-Signal header values
export const CONTENT_SIGNALS = {
  aiTrain: 'ai-train=yes',
  search: 'search=yes',
  aiInput: 'ai-input=yes',
  noTrain: 'ai-train=no',
  noSearch: 'search=no',
  noInput: 'ai-input=no'
};
