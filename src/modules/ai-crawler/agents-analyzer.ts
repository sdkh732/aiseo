// agents.json Analyzer - Validates and generates .well-known/agents.json

import { AgentsJsonAnalysis } from '../../core/types';

export interface AgentsJson {
  $schema?: string;
  version?: string;
  siteInfo?: {
    name: string;
    description?: string;
    logoUrl?: string;
    primaryUrl: string;
  };
  aiContent?: {
    llmsTxt?: string;
    llmsFullTxt?: string;
    markdownPages?: {
      description?: string;
      examples?: string[];
    };
  };
  capabilities?: {
    name: string;
    description?: string;
    endpoint: string;
    method?: string;
    contentType?: string;
    parameters?: Record<string, any>;
  }[];
  externalResources?: Record<string, string>;
  policy?: {
    termsOfServiceUrl?: string;
    privacyPolicyUrl?: string;
    contactEmail?: string;
  };
  agents?: {
    name: string;
    description?: string;
    url?: string;
    protocol?: string;
  }[];
}

export function validateAgentsJson(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('Invalid JSON structure');
    return { valid: false, errors };
  }

  // Check for siteInfo
  if (!data.siteInfo) {
    errors.push('Missing siteInfo section');
  } else {
    if (!data.siteInfo.name) errors.push('Missing siteInfo.name');
    if (!data.siteInfo.primaryUrl) errors.push('Missing siteInfo.primaryUrl');
  }

  // Check for aiContent
  if (!data.aiContent) {
    errors.push('Missing aiContent section');
  } else {
    if (!data.aiContent.llmsTxt) {
      errors.push('Missing aiContent.llmsTxt reference');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function analyzeAgentsJson(data: any | null): AgentsJsonAnalysis {
  if (!data) {
    return {
      exists: false,
      valid: false,
      hasSiteInfo: false,
      hasAiContent: false,
      hasCapabilities: false,
      issues: ['.well-known/agents.json not found'],
      recommendations: [
        'Create .well-known/agents.json for AI agent discovery',
        'Include siteInfo with name and primaryUrl',
        'Add aiContent section with llmsTxt reference',
        'Define capabilities for AI-accessible endpoints'
      ]
    };
  }

  const validation = validateAgentsJson(data);

  const hasSiteInfo = !!data.siteInfo;
  const hasAiContent = !!data.aiContent;
  const hasCapabilities = Array.isArray(data.capabilities) && data.capabilities.length > 0;

  const issues: string[] = [...validation.errors];
  const recommendations: string[] = [];

  if (hasSiteInfo) {
    if (!data.siteInfo.description) {
      issues.push('siteInfo.description is missing');
      recommendations.push('Add a description to help AI understand your site');
    }
    if (!data.siteInfo.logoUrl) {
      issues.push('siteInfo.logoUrl is missing');
      recommendations.push('Add a logo URL for visual identification');
    }
  }

  if (hasAiContent) {
    if (!data.aiContent.llmsFullTxt) {
      recommendations.push('Consider adding llmsFullTxt for larger context windows');
    }
    if (!data.aiContent.markdownPages) {
      recommendations.push('Add markdownPages section to indicate markdown availability');
    }
  }

  if (!hasCapabilities) {
    issues.push('No capabilities defined');
    recommendations.push('Add capabilities to define AI-accessible endpoints');
  }

  return {
    exists: true,
    valid: validation.valid,
    content: data,
    hasSiteInfo,
    hasAiContent,
    hasCapabilities,
    issues,
    recommendations
  };
}

export function generateAgentsJson(config: {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  logoUrl?: string;
  llmsTxtUrl?: string;
  llmsFullTxtUrl?: string;
  capabilities?: {
    name: string;
    description: string;
    endpoint: string;
  }[];
  externalResources?: Record<string, string>;
  termsOfServiceUrl?: string;
  privacyPolicyUrl?: string;
  contactEmail?: string;
}): AgentsJson {
  const agentsJson: AgentsJson = {
    $schema: 'https://agentprotocol.ai/schemas/agents.json',
    version: '1.0.0',
    siteInfo: {
      name: config.siteName,
      description: config.siteDescription,
      logoUrl: config.logoUrl || `${config.siteUrl}/logo.png`,
      primaryUrl: config.siteUrl
    },
    aiContent: {
      llmsTxt: config.llmsTxtUrl || `${config.siteUrl}/llms.txt`,
      llmsFullTxt: config.llmsFullTxtUrl || `${config.siteUrl}/llms-full.txt`,
      markdownPages: {
        description: 'Append .md to any page URL for markdown version',
        examples: [
          `${config.siteUrl}/index.md`,
          `${config.siteUrl}/about.md`
        ]
      }
    },
    capabilities: config.capabilities || [
      {
        name: 'GetLLMContext',
        description: 'Returns curated content for AI/LLM consumption',
        endpoint: `${config.siteUrl}/llms.txt`,
        method: 'GET',
        contentType: 'text/markdown'
      },
      {
        name: 'GetFullContext',
        description: 'Returns full expanded content for larger context windows',
        endpoint: `${config.siteUrl}/llms-full.txt`,
        method: 'GET',
        contentType: 'text/markdown'
      }
    ],
    externalResources: config.externalResources || {},
    policy: {
      termsOfServiceUrl: config.termsOfServiceUrl,
      privacyPolicyUrl: config.privacyPolicyUrl,
      contactEmail: config.contactEmail
    }
  };

  return agentsJson;
}
