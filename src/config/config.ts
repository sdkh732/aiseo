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
  
  // AI Analysis
  aiAnalysisEnabled: boolean;
  aiAnalysisModel: string;
  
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
  return {
    // Server
    port: parseInt(process.env.PORT || '3000'),
    
    // API Keys
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    googleApiKey: process.env.GOOGLE_API_KEY,
    
    // AI Analysis
    aiAnalysisEnabled: process.env.AI_ANALYSIS_ENABLED === 'true',
    aiAnalysisModel: process.env.AI_ANALYSIS_MODEL || 'gpt-4o-mini',
    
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
  return !!(config.openaiApiKey || config.anthropicApiKey || config.googleApiKey);
}

// Get available API key
export function getAvailableApiKey(): { provider: string; key: string } | null {
  const config = getConfig();
  
  if (config.openaiApiKey) {
    return { provider: 'openai', key: config.openaiApiKey };
  }
  if (config.anthropicApiKey) {
    return { provider: 'anthropic', key: config.anthropicApiKey };
  }
  if (config.googleApiKey) {
    return { provider: 'google', key: config.googleApiKey };
  }
  
  return null;
}
