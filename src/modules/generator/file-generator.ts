// File Generator - Auto-generates optimized files for AI visibility

import { GeneratedFiles, GenerateOptions, PageAnalysis } from '../../core/types';
import { generateOptimizedRobotsTxt } from '../ai-crawler/robots-analyzer';
import { generateLlmsTxt, generateLlmsFullTxt } from '../ai-crawler/llms-analyzer';
import { generateAgentsJson } from '../ai-crawler/agents-analyzer';
import {
  generateArticleSchema,
  generateProductSchema,
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateFAQSchema,
  generateBreadcrumbSchema
} from '../structured-data/schema-analyzer';

export interface GeneratorConfig {
  siteName: string;
  siteUrl: string;
  siteDescription: string;
  logoUrl?: string;
  contactEmail?: string;
  termsOfServiceUrl?: string;
  privacyPolicyUrl?: string;
}

export class Generator {
  private config: GeneratorConfig;

  constructor(config: GeneratorConfig) {
    this.config = config;
  }

  async generate(analysis: PageAnalysis, options: GenerateOptions): Promise<GeneratedFiles> {
    const files: GeneratedFiles = {};

    if (options.llmsTxt) {
      files.llmsTxt = this.generateLlmsTxt(analysis);
    }

    if (options.llmsFullTxt) {
      files.llmsFullTxt = this.generateLlmsFullTxt(analysis);
    }

    if (options.agentsJson) {
      files.agentsJson = this.generateAgentsJson();
    }

    if (options.schema) {
      files.schemaJsonLd = this.generateSchema(analysis);
    }

    if (options.robotsTxt) {
      files.robotsTxt = this.generateRobotsTxt();
    }

    if (options.markdown) {
      files.markdown = this.generateMarkdown(analysis);
    }

    if (options.contentSignals) {
      files.nginxConfig = this.generateNginxConfig();
      files.apacheConfig = this.generateApacheConfig();
    }

    return files;
  }

  private generateLlmsTxt(analysis: PageAnalysis): string {
    const sections = [
      {
        title: 'Documentation',
        links: [
          { name: analysis.title, url: analysis.url, description: analysis.description }
        ]
      }
    ];

    // Add schema types as sections if available
    if (analysis.schema.types.length > 0) {
      sections.push({
        title: 'Content Types',
        links: analysis.schema.types.map(type => ({
          name: type,
          url: `${this.config.siteUrl}#${type.toLowerCase()}`,
          description: `${type} content`
        }))
      });
    }

    return generateLlmsTxt(
      this.config.siteName,
      this.config.siteDescription,
      sections
    );
  }

  private generateLlmsFullTxt(analysis: PageAnalysis): string {
    return generateLlmsFullTxt(
      this.config.siteName,
      this.config.siteDescription,
      [{
        title: analysis.title,
        url: analysis.url,
        content: analysis.description
      }]
    );
  }

  private generateAgentsJson(): string {
    const agentsJson = generateAgentsJson({
      siteName: this.config.siteName,
      siteDescription: this.config.siteDescription,
      siteUrl: this.config.siteUrl,
      logoUrl: this.config.logoUrl,
      termsOfServiceUrl: this.config.termsOfServiceUrl,
      privacyPolicyUrl: this.config.privacyPolicyUrl,
      contactEmail: this.config.contactEmail
    });

    return JSON.stringify(agentsJson, null, 2);
  }

  private generateSchema(analysis: PageAnalysis): string {
    // Detect page type and generate appropriate schema
    const url = analysis.url.toLowerCase();
    
    if (url.includes('/product') || url.includes('/shop')) {
      return JSON.stringify(generateProductSchema({
        name: analysis.title,
        description: analysis.description
      }), null, 2);
    }

    if (url.includes('/faq')) {
      return JSON.stringify(generateFAQSchema([]), null, 2);
    }

    // Default to Article schema
    return JSON.stringify(generateArticleSchema({
      title: analysis.title,
      description: analysis.description,
      url: analysis.url
    }), null, 2);
  }

  private generateRobotsTxt(): string {
    return generateOptimizedRobotsTxt(null, this.config.siteUrl);
  }

  private generateMarkdown(analysis: PageAnalysis): string {
    const lines: string[] = [];

    lines.push(`# ${analysis.title}`);
    lines.push('');
    lines.push(`> ${analysis.description}`);
    lines.push('');
    lines.push(`**URL:** ${analysis.url}`);
    lines.push(`**Analyzed:** ${analysis.timestamp}`);
    lines.push('');
    lines.push('## AI Visibility Score');
    lines.push('');
    lines.push(`**Overall Score:** ${analysis.score.total}/100`);
    lines.push('');
    lines.push('| Category | Score |');
    lines.push('|----------|-------|');
    lines.push(`| Crawler Access | ${analysis.score.crawlerAccess}/100 |`);
    lines.push(`| Structured Data | ${analysis.score.structuredData}/100 |`);
    lines.push(`| Content Quality | ${analysis.score.contentQuality}/100 |`);
    lines.push(`| Technical | ${analysis.score.technical}/100 |`);
    lines.push('');

    if (analysis.issues.length > 0) {
      lines.push('## Issues Found');
      lines.push('');
      for (const issue of analysis.issues) {
        lines.push(`- **[${issue.severity.toUpperCase()}]** ${issue.title}`);
        lines.push(`  ${issue.description}`);
      }
      lines.push('');
    }

    if (analysis.recommendations.length > 0) {
      lines.push('## Recommendations');
      lines.push('');
      for (const rec of analysis.recommendations) {
        lines.push(`### ${rec.title}`);
        lines.push('');
        lines.push(rec.description);
        lines.push('');
        lines.push(`**Impact:** ${rec.impact}`);
        lines.push('');
        lines.push(`**How to implement:** ${rec.implementation}`);
        lines.push('');
      }
    }

    return lines.join('\n');
  }

  private generateNginxConfig(): string {
    return `# AI Visibility Optimizer - Nginx Configuration
# Add this to your nginx.conf or site configuration

# Enable Content-Signal header
add_header Content-Signal "ai-train=yes, search=yes, ai-input=yes" always;

# Serve llms.txt
location = /llms.txt {
    default_type text/markdown;
    alias /path/to/your/llms.txt;
}

# Serve agents.json
location = /.well-known/agents.json {
    default_type application/json;
    alias /path/to/your/agents.json;
}

# Serve markdown versions of pages
location ~* \\.md$ {
    default_type text/markdown;
    # Add your markdown serving logic here
}

# AI Crawler detection
map \$http_user_agent \$is_ai_crawler {
    default 0;
    ~*GPTBot 1;
    ~*ClaudeBot 1;
    ~*PerplexityBot 1;
    ~*Google-Extended 1;
    ~*Meta-ExternalAgent 1;
}
`;
  }

  private generateApacheConfig(): string {
    return `# AI Visibility Optimizer - Apache Configuration
# Add this to your .htaccess or apache configuration

# Enable Content-Signal header
Header always set Content-Signal "ai-train=yes, search=yes, ai-input=yes"

# Serve llms.txt
<Files "llms.txt">
    ForceType text/markdown
</Files>

# Serve agents.json
<Files "agents.json">
    ForceType application/json
</Files>

# AI Crawler detection
SetEnvIfNoCase User-Agent "(GPTBot|ClaudeBot|PerplexityBot|Google-Extended|Meta-ExternalAgent)" is_ai_crawler
`;
  }
}
