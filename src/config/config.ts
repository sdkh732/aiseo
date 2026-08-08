// AISEO Configuration Loader

import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env file
config({ path: resolve(process.cwd(), '.env') });

export interface AISEOConfig {
  // Server
  port: number;
  
  // API Keys
  openaiApiKey?: string;
  anthropicApiKey?: string;
  googleApiKey?: string;
  deepseekApiKey?: string;
  mistralApiKey?: string;
  groqApiKey?: string;
  
  // AI Analysis
  aiAnalysisEnabled: boolean;
  aiAnalysisModel: string;
  aiAnalysisProvider: string;
  
  // Monitoring
  monitorInterval: number;
  monitorAlertEmail?: string;
  monitorAlertSlackWebhook?: string;
  
  // Dashboard
  dashboardPort: number;
  dashboardPassword?: string;
  
  // Scoring weights
  scoring: {
    crawlerAccess: number;
    structuredData: number;
    contentQuality: number;
    technical: number;
  };
}

export function loadConfig(): AISEOConfig {
  // Auto-detect provider based on available key
  let provider = process.env.AI_ANALYSIS_PROVIDER || 'openai';
  if (!process.env.AI_ANALYSIS_PROVIDER) {
    if (process.env.DEEPSEEK_API_KEY) provider = 'deepseek';
    else if (process.env.OPENAI_API_KEY) provider = 'openai';
    else if (process.env.ANTHROPIC_API_KEY) provider = 'anthropic';
    else if (process.env.GOOGLE_API_KEY) provider = 'google';
    else if (process.env.MISTRAL_API_KEY) provider = 'mistral';
    else if (process.env.GROQ_API_KEY) provider = 'groq';
  }

  // Default model based on provider
  const defaultModels: Record<string, string> = {
    openai: 'gpt-4o-mini',
    anthropic: 'claude-3-haiku-20240307',
    google: 'gemini-pro',
    deepseek: 'deepseek-chat',
    mistral: 'mistral-small',
    groq: 'llama3-8b-8192'
  };

  return {
    // Server
    port: parseInt(process.env.PORT || '3000'),
    
    // API Keys
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    googleApiKey: process.env.GOOGLE_API_KEY,
    deepseekApiKey: process.env.DEEPSEEK_API_KEY,
    mistralApiKey: process.env.MISTRAL_API_KEY,
    groqApiKey: process.env.GROQ_API_KEY,
    
    // AI Analysis
    aiAnalysisEnabled: process.env.AI_ANALYSIS_ENABLED === 'true',
    aiAnalysisModel: process.env.AI_ANALYSIS_MODEL || defaultModels[provider] || 'deepseek-chat',
    aiAnalysisProvider: provider,
    
    // Monitoring
    monitorInterval: parseInt(process.env.MONITOR_INTERVAL || '3600'),
    monitorAlertEmail: process.env.MONITOR_ALERT_EMAIL,
    monitorAlertSlackWebhook: process.env.MONITOR_ALERT_SLACK_WEBHOOK,
    
    // Dashboard
    dashboardPort: parseInt(process.env.DASHBOARD_PORT || '3000'),
    dashboardPassword: process.env.DASHBOARD_PASSWORD,
    
    // Scoring weights
    scoring: {
      crawlerAccess: parseFloat(process.env.SCORE_CRAWLER_ACCESS || '0.25'),
      structuredData: parseFloat(process.env.SCORE_STRUCTURED_DATA || '0.25'),
      contentQuality: parseFloat(process.env.SCORE_CONTENT_QUALITY || '0.30'),
      technical: parseFloat(process.env.SCORE_TECHNICAL || '0.20'),
    }
  };
}

// Singleton config
let _config: AISEOConfig | null = null;

export function getConfig(): AISEOConfig {
  if (!_config) {
    _config = loadConfig();
  }
  return _config;
}

// Validate API key
export function hasValidApiKey(): boolean {
  const config = getConfig();
  return !!(
    config.openaiApiKey || 
    config.anthropicApiKey || 
    config.googleApiKey ||
    config.deepseekApiKey ||
    config.mistralApiKey ||
    config.groqApiKey
  );
}

// Get available API key
export function getAvailableApiKey(): { provider: string; key: string; baseUrl?: string } | null {
  const config = getConfig();
  
  if (config.deepseekApiKey) {
    return { provider: 'deepseek', key: config.deepseekApiKey, baseUrl: 'https://api.deepseek.com/v1' };
  }
  if (config.openaiApiKey) {
    return { provider: 'openai', key: config.openaiApiKey };
  }
  if (config.anthropicApiKey) {
    return { provider: 'anthropic', key: config.anthropicApiKey };
  }
  if (config.googleApiKey) {
    return { provider: 'google', key: config.googleApiKey };
  }
  if (config.mistralApiKey) {
    return { provider: 'mistral', key: config.mistralApiKey, baseUrl: 'https://api.mistral.ai/v1' };
  }
  if (config.groqApiKey) {
    return { provider: 'groq', key: config.groqApiKey, baseUrl: 'https://api.groq.com/openai/v1' };
  }
  
  return null;
}

// Get all configured providers
export function getConfiguredProviders(): string[] {
  const config = getConfig();
  const providers: string[] = [];
  
  if (config.openaiApiKey) providers.push('openai');
  if (config.anthropicApiKey) providers.push('anthropic');
  if (config.googleApiKey) providers.push('google');
  if (config.deepseekApiKey) providers.push('deepseek');
  if (config.mistralApiKey) providers.push('mistral');
  if (config.groqApiKey) providers.push('groq');
  
  return providers;
}
