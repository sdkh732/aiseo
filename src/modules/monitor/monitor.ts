// Monitor Module - Continuous AI Visibility Monitoring

import { Analyzer } from '../../core/analyzer';
import { PageAnalysis } from '../../core/types';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export interface MonitorConfig {
  url: string;
  interval: number; // milliseconds
  outputDir: string;
  onAnalysis?: (analysis: PageAnalysis) => void;
  onAlert?: (alert: Alert) => void;
}

export interface Alert {
  type: 'score-drop' | 'issue-detected' | 'crawler-blocked' | 'file-missing';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  details?: any;
}

export interface MonitorReport {
  url: string;
  startTime: string;
  lastCheck: string;
  checksCount: number;
  currentScore: number;
  previousScore: number | null;
  scoreHistory: { timestamp: string; score: number }[];
  alerts: Alert[];
  issues: { id: string; count: number; lastSeen: string }[];
}

export class Monitor {
  private config: MonitorConfig;
  private analyzer: Analyzer;
  private intervalId: NodeJS.Timeout | null = null;
  private report: MonitorReport;
  private isRunning: boolean = false;

  constructor(config: MonitorConfig) {
    this.config = config;
    this.analyzer = new Analyzer();
    this.report = {
      url: config.url,
      startTime: new Date().toISOString(),
      lastCheck: '',
      checksCount: 0,
      currentScore: 0,
      previousScore: null,
      scoreHistory: [],
      alerts: [],
      issues: []
    };

    // Load existing report if available
    this.loadReport();
  }

  private getReportPath(): string {
    return join(this.config.outputDir, 'monitor-report.json');
  }

  private loadReport(): void {
    const reportPath = this.getReportPath();
    if (existsSync(reportPath)) {
      try {
        const data = JSON.parse(readFileSync(reportPath, 'utf-8'));
        this.report = { ...this.report, ...data };
      } catch (e) {
        // Invalid report file, start fresh
      }
    }
  }

  private saveReport(): void {
    if (!existsSync(this.config.outputDir)) {
      mkdirSync(this.config.outputDir, { recursive: true });
    }
    writeFileSync(this.getReportPath(), JSON.stringify(this.report, null, 2));
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Monitor is already running');
      return;
    }

    this.isRunning = true;
    console.log(`🔍 Starting monitor for ${this.config.url}`);
    console.log(`⏱️  Check interval: ${this.config.interval / 1000}s`);
    console.log('');

    // Run first check immediately
    await this.runCheck();

    // Schedule subsequent checks
    this.intervalId = setInterval(async () => {
      await this.runCheck();
    }, this.config.interval);

    // Handle graceful shutdown
    process.on('SIGINT', () => this.stop());
    process.on('SIGTERM', () => this.stop());
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    this.saveReport();
    console.log('\n📊 Monitor stopped');
    this.printSummary();
  }

  async runCheck(): Promise<PageAnalysis> {
    const timestamp = new Date().toISOString();
    console.log(`\n[${timestamp}] Running check...`);

    try {
      const analysis = await this.analyzer.analyze(this.config.url);
      
      // Update report
      this.report.previousScore = this.report.currentScore;
      this.report.currentScore = analysis.score.total;
      this.report.lastCheck = timestamp;
      this.report.checksCount++;

      // Add to history
      this.report.scoreHistory.push({
        timestamp,
        score: analysis.score.total
      });

      // Keep only last 100 history entries
      if (this.report.scoreHistory.length > 100) {
        this.report.scoreHistory = this.report.scoreHistory.slice(-100);
      }

      // Check for alerts
      this.checkAlerts(analysis);

      // Update issues
      this.updateIssues(analysis);

      // Save report
      this.saveReport();

      // Print current status
      this.printStatus(analysis);

      // Call callback if provided
      if (this.config.onAnalysis) {
        this.config.onAnalysis(analysis);
      }

      return analysis;
    } catch (error: any) {
      console.error(`❌ Check failed: ${error.message}`);
      throw error;
    }
  }

  private checkAlerts(analysis: PageAnalysis): void {
    const timestamp = new Date().toISOString();

    // Check for score drop
    if (this.report.previousScore !== null) {
      const scoreDiff = this.report.currentScore - this.report.previousScore;
      if (scoreDiff < -10) {
        const alert: Alert = {
          type: 'score-drop',
          severity: scoreDiff < -20 ? 'critical' : 'warning',
          message: `Score dropped by ${Math.abs(scoreDiff)} points`,
          timestamp,
          details: {
            previous: this.report.previousScore,
            current: this.report.currentScore
          }
        };
        this.report.alerts.push(alert);
        if (this.config.onAlert) {
          this.config.onAlert(alert);
        }
      }
    }

    // Check for blocked crawlers
    const blockedCrawlers = analysis.robots.aiCrawlers.filter(c => !c.allowed);
    if (blockedCrawlers.length > 0) {
      const criticalCrawlers = blockedCrawlers.filter(c => 
        ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot'].includes(c.crawler)
      );
      
      if (criticalCrawlers.length > 0) {
        const alert: Alert = {
          type: 'crawler-blocked',
          severity: 'critical',
          message: `Critical AI crawlers blocked: ${criticalCrawlers.map(c => c.crawler).join(', ')}`,
          timestamp,
          details: { crawlers: criticalCrawlers }
        };
        this.report.alerts.push(alert);
        if (this.config.onAlert) {
          this.config.onAlert(alert);
        }
      }
    }

    // Check for missing files
    const missingFiles = [];
    if (!analysis.robots.exists) missingFiles.push('robots.txt');
    if (!analysis.llmsTxt.exists) missingFiles.push('llms.txt');
    if (!analysis.agentsJson.exists) missingFiles.push('agents.json');

    if (missingFiles.length > 0) {
      const alert: Alert = {
        type: 'file-missing',
        severity: 'warning',
        message: `Missing AI files: ${missingFiles.join(', ')}`,
        timestamp,
        details: { files: missingFiles }
      };
      this.report.alerts.push(alert);
      if (this.config.onAlert) {
        this.config.onAlert(alert);
      }
    }

    // Keep only last 50 alerts
    if (this.report.alerts.length > 50) {
      this.report.alerts = this.report.alerts.slice(-50);
    }
  }

  private updateIssues(analysis: PageAnalysis): void {
    const timestamp = new Date().toISOString();

    for (const issue of analysis.issues) {
      const existing = this.report.issues.find(i => i.id === issue.id);
      if (existing) {
        existing.count++;
        existing.lastSeen = timestamp;
      } else {
        this.report.issues.push({
          id: issue.id,
          count: 1,
          lastSeen: timestamp
        });
      }
    }
  }

  private printStatus(analysis: PageAnalysis): void {
    const scoreColor = analysis.score.total >= 70 ? '🟢' : 
                       analysis.score.total >= 40 ? '🟡' : '🔴';
    
    console.log(`${scoreColor} Score: ${analysis.score.total}/100`);
    
    if (this.report.previousScore !== null) {
      const diff = analysis.score.total - this.report.previousScore;
      if (diff > 0) {
        console.log(`📈 Improved by +${diff} points`);
      } else if (diff < 0) {
        console.log(`📉 Dropped by ${Math.abs(diff)} points`);
      } else {
        console.log(`➡️  No change`);
      }
    }

    // Print category scores
    console.log(`   Crawler: ${analysis.score.crawlerAccess} | Data: ${analysis.score.structuredData} | Content: ${analysis.score.contentQuality} | Tech: ${analysis.score.technical}`);
    
    // Print alerts
    const recentAlerts = this.report.alerts.filter(a => {
      const alertTime = new Date(a.timestamp).getTime();
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
      return alertTime > fiveMinutesAgo;
    });

    if (recentAlerts.length > 0) {
      console.log('\n⚠️  Recent Alerts:');
      for (const alert of recentAlerts) {
        const icon = alert.severity === 'critical' ? '🔴' : 
                     alert.severity === 'warning' ? '🟡' : 'ℹ️';
        console.log(`   ${icon} ${alert.message}`);
      }
    }
  }

  private printSummary(): void {
    console.log('\n📊 Monitoring Summary');
    console.log('━'.repeat(40));
    console.log(`URL: ${this.report.url}`);
    console.log(`Checks: ${this.report.checksCount}`);
    console.log(`Current Score: ${this.report.currentScore}/100`);
    
    if (this.report.scoreHistory.length > 1) {
      const first = this.report.scoreHistory[0].score;
      const last = this.report.scoreHistory[this.report.scoreHistory.length - 1].score;
      const change = last - first;
      console.log(`Overall Change: ${change > 0 ? '+' : ''}${change} points`);
    }

    if (this.report.alerts.length > 0) {
      const critical = this.report.alerts.filter(a => a.severity === 'critical').length;
      const warnings = this.report.alerts.filter(a => a.severity === 'warning').length;
      console.log(`Alerts: ${critical} critical, ${warnings} warnings`);
    }

    if (this.report.issues.length > 0) {
      console.log('\nTop Issues:');
      const sorted = [...this.report.issues].sort((a, b) => b.count - a.count);
      for (const issue of sorted.slice(0, 5)) {
        console.log(`   - ${issue.id}: seen ${issue.count} times`);
      }
    }
  }

  getReport(): MonitorReport {
    return { ...this.report };
  }

  getScoreHistory(): { timestamp: string; score: number }[] {
    return [...this.report.scoreHistory];
  }

  getAlerts(severity?: 'critical' | 'warning' | 'info'): Alert[] {
    if (severity) {
      return this.report.alerts.filter(a => a.severity === severity);
    }
    return [...this.report.alerts];
  }
}

// Export monitor as CSV
export function exportMonitorCSV(report: MonitorReport): string {
  const lines: string[] = ['timestamp,score'];
  
  for (const entry of report.scoreHistory) {
    lines.push(`${entry.timestamp},${entry.score}`);
  }

  return lines.join('\n');
}

// Export alerts as markdown
export function exportAlertsMarkdown(alerts: Alert[]): string {
  const lines: string[] = ['# Monitor Alerts', ''];

  const grouped = {
    critical: alerts.filter(a => a.severity === 'critical'),
    warning: alerts.filter(a => a.severity === 'warning'),
    info: alerts.filter(a => a.severity === 'info')
  };

  if (grouped.critical.length > 0) {
    lines.push('## Critical Alerts');
    lines.push('');
    for (const alert of grouped.critical) {
      lines.push(`- 🔴 **${alert.message}** (${alert.timestamp})`);
    }
    lines.push('');
  }

  if (grouped.warning.length > 0) {
    lines.push('## Warnings');
    lines.push('');
    for (const alert of grouped.warning) {
      lines.push(`- 🟡 ${alert.message} (${alert.timestamp})`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
