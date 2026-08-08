#!/usr/bin/env node

// AI Visibility Optimizer - CLI Interface

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import Table from 'cli-table3';
import { Analyzer } from '../core/analyzer';
import { Generator } from '../modules/generator/file-generator';
import { Monitor } from '../modules/monitor/monitor';
import { analyzeWithAI, isAIAvailable, getProviderInfo } from '../modules/ai-analysis/ai-analyzer';
import { startDashboard } from '../web/server';
import { loadConfig, hasValidApiKey, getConfig } from '../config/config';
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

// Normalize URL
function normalizeUrl(url: string): string {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return url.replace(/\/$/, '');
}

const program = new Command();

program
  .name('aio')
  .description('AI Visibility Optimizer - Make your website discoverable by AI')
  .version('1.0.0');

// Analyze command
program
  .command('analyze')
  .description('Analyze a URL for AI visibility')
  .argument('<url>', 'URL to analyze')
  .option('-v, --verbose', 'Show detailed analysis')
  .option('-j, --json', 'Output as JSON')
  .option('--no-robots', 'Skip robots.txt check')
  .option('--no-llms', 'Skip llms.txt check')
  .option('--no-schema', 'Skip schema check')
  .option('--no-content', 'Skip content analysis')
  .action(async (url: string, options: any) => {
    const normalizedUrl = normalizeUrl(url);
    const spinner = ora(`Analyzing ${normalizedUrl}...`).start();
    
    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl, {
        checkRobots: options.robots,
        checkLlmsTxt: options.llms,
        checkSchema: options.schema,
        checkContent: options.content
      });

      spinner.succeed('Analysis complete!');

      if (options.json) {
        console.log(JSON.stringify(analysis, null, 2));
        return;
      }

      // Print score
      console.log('');
      console.log(chalk.bold('🔍 AI Visibility Analysis'));
      console.log(chalk.gray('━'.repeat(50)));
      console.log('');
      console.log(chalk.bold(`URL: ${analysis.url}`));
      console.log(chalk.bold(`Title: ${analysis.title}`));
      console.log('');

      // Score display
      const scoreColor = analysis.score.total >= 70 ? 'green' : 
                         analysis.score.total >= 40 ? 'yellow' : 'red';
      
      console.log(chalk.bold('📊 Overall Score:'), chalk[scoreColor].bold(`${analysis.score.total}/100`));
      console.log('');

      // Score breakdown table
      const scoreTable = new Table({
        head: ['Category', 'Score', 'Status'],
        colWidths: [25, 10, 15]
      });

      const categories = [
        { name: 'Crawler Access', score: analysis.score.crawlerAccess },
        { name: 'Structured Data', score: analysis.score.structuredData },
        { name: 'Content Quality', score: analysis.score.contentQuality },
        { name: 'Technical', score: analysis.score.technical }
      ];

      for (const cat of categories) {
        const status = cat.score >= 70 ? '✅' : cat.score >= 40 ? '⚠️' : '❌';
        scoreTable.push([cat.name, `${cat.score}/100`, status]);
      }

      console.log(scoreTable.toString());
      console.log('');

      // AI Crawlers status
      console.log(chalk.bold('🤖 AI Crawler Access:'));
      console.log('');
      
      const crawlerTable = new Table({
        head: ['Crawler', 'Status', 'Company'],
        colWidths: [20, 10, 15]
      });

      for (const crawler of analysis.robots.aiCrawlers.slice(0, 10)) {
        const status = crawler.allowed ? '✅ Allowed' : '❌ Blocked';
        crawlerTable.push([crawler.crawler, status, '']);
      }

      console.log(crawlerTable.toString());
      console.log('');

      // Files status
      console.log(chalk.bold('📁 AI Files:'));
      console.log('');
      console.log(`  robots.txt: ${analysis.robots.exists ? '✅ Found' : '❌ Missing'}`);
      console.log(`  llms.txt: ${analysis.llmsTxt.exists ? '✅ Found' : '❌ Missing'}`);
      console.log(`  agents.json: ${analysis.agentsJson.exists ? '✅ Found' : '❌ Missing'}`);
      console.log('');

      // Schema status
      console.log(chalk.bold('📋 Structured Data:'));
      console.log('');
      console.log(`  Schema.org: ${analysis.schema.exists ? '✅ Found' : '❌ Missing'}`);
      if (analysis.schema.exists) {
        console.log(`  Types: ${analysis.schema.types.join(', ')}`);
      }
      console.log(`  Open Graph: ${analysis.openGraph.exists ? '✅ Found' : '❌ Missing'}`);
      console.log(`  Twitter Cards: ${analysis.twitterCards.exists ? '✅ Found' : '❌ Missing'}`);
      console.log('');

      // Issues
      if (analysis.issues.length > 0) {
        console.log(chalk.bold('⚠️  Issues Found:'));
        console.log('');
        for (const issue of analysis.issues.slice(0, 5)) {
          const icon = issue.severity === 'critical' ? '🔴' : 
                       issue.severity === 'high' ? '🟠' : 
                       issue.severity === 'medium' ? '🟡' : '🔵';
          console.log(`  ${icon} ${issue.title}`);
        }
        if (analysis.issues.length > 5) {
          console.log(chalk.gray(`  ... and ${analysis.issues.length - 5} more issues`));
        }
        console.log('');
      }

      // Recommendations
      if (analysis.recommendations.length > 0) {
        console.log(chalk.bold('💡 Top Recommendations:'));
        console.log('');
        for (const rec of analysis.recommendations.slice(0, 3)) {
          console.log(chalk.cyan(`  • ${rec.title}`));
          console.log(chalk.gray(`    ${rec.description}`));
        }
        console.log('');
      }

    } catch (error: any) {
      spinner.fail('Analysis failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Generate command
program
  .command('generate')
  .description('Generate optimized files for AI visibility')
  .argument('<url>', 'URL to analyze')
  .option('-o, --output <dir>', 'Output directory', './aio-output')
  .option('--all', 'Generate all files')
  .option('--llms', 'Generate llms.txt')
  .option('--agents', 'Generate agents.json')
  .option('--schema', 'Generate schema.jsonld')
  .option('--robots', 'Generate robots.txt')
  .option('--markdown', 'Generate markdown report')
  .action(async (url: string, options: any) => {
    const normalizedUrl = normalizeUrl(url);
    const spinner = ora(`Analyzing ${normalizedUrl}...`).start();
    
    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl);

      spinner.text = 'Generating files...';

      const generator = new Generator({
        siteName: analysis.title || 'Website',
        siteUrl: normalizedUrl,
        siteDescription: analysis.description || ''
      });

      const generateAll = options.all || 
        (!options.llms && !options.agents && !options.schema && !options.robots && !options.markdown);

      const files = await generator.generate(analysis, {
        llmsTxt: generateAll || options.llms,
        agentsJson: generateAll || options.agents,
        schema: generateAll || options.schema,
        robotsTxt: generateAll || options.robots,
        markdown: generateAll || options.markdown,
        outputDir: options.output
      });

      // Create output directory
      if (!existsSync(options.output)) {
        mkdirSync(options.output, { recursive: true });
      }

      // Write files
      const generatedFiles: string[] = [];

      if (files.llmsTxt) {
        writeFileSync(join(options.output, 'llms.txt'), files.llmsTxt);
        generatedFiles.push('llms.txt');
      }

      if (files.llmsFullTxt) {
        writeFileSync(join(options.output, 'llms-full.txt'), files.llmsFullTxt);
        generatedFiles.push('llms-full.txt');
      }

      if (files.agentsJson) {
        const agentsDir = join(options.output, '.well-known');
        if (!existsSync(agentsDir)) {
          mkdirSync(agentsDir, { recursive: true });
        }
        writeFileSync(join(agentsDir, 'agents.json'), files.agentsJson);
        generatedFiles.push('.well-known/agents.json');
      }

      if (files.schemaJsonLd) {
        writeFileSync(join(options.output, 'schema.jsonld'), files.schemaJsonLd);
        generatedFiles.push('schema.jsonld');
      }

      if (files.robotsTxt) {
        writeFileSync(join(options.output, 'robots.txt'), files.robotsTxt);
        generatedFiles.push('robots.txt');
      }

      if (files.markdown) {
        writeFileSync(join(options.output, 'report.md'), files.markdown);
        generatedFiles.push('report.md');
      }

      if (files.nginxConfig) {
        writeFileSync(join(options.output, 'nginx.conf'), files.nginxConfig);
        generatedFiles.push('nginx.conf');
      }

      if (files.apacheConfig) {
        writeFileSync(join(options.output, '.htaccess'), files.apacheConfig);
        generatedFiles.push('.htaccess');
      }

      spinner.succeed('Files generated!');

      console.log('');
      console.log(chalk.bold('📁 Generated Files:'));
      console.log('');
      for (const file of generatedFiles) {
        console.log(chalk.green(`  ✅ ${file}`));
      }
      console.log('');
      console.log(chalk.gray(`Output directory: ${options.output}`));
      console.log('');

    } catch (error: any) {
      spinner.fail('Generation failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Check robots command
program
  .command('robots')
  .description('Check robots.txt for AI crawler access')
  .argument('<url>', 'URL to check')
  .action(async (url: string) => {
    const normalizedUrl = normalizeUrl(url);
    const spinner = ora('Checking robots.txt...').start();
    
    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl, {
        checkLlmsTxt: false,
        checkAgentsJson: false,
        checkSchema: false,
        checkContent: false
      });

      spinner.succeed('Check complete!');

      console.log('');
      console.log(chalk.bold('🤖 AI Crawler Access:'));
      console.log('');

      const table = new Table({
        head: ['Crawler', 'Company', 'Access'],
        colWidths: [20, 15, 15]
      });

      const crawlerCompanies: Record<string, string> = {
        'GPTBot': 'OpenAI',
        'OAI-SearchBot': 'OpenAI',
        'ChatGPT-User': 'OpenAI',
        'ClaudeBot': 'Anthropic',
        'Claude-Web': 'Anthropic',
        'PerplexityBot': 'Perplexity',
        'Google-Extended': 'Google',
        'Meta-ExternalAgent': 'Meta',
        'Amazonbot': 'Amazon',
        'CCBot': 'Common Crawl'
      };

      for (const crawler of analysis.robots.aiCrawlers) {
        const company = crawlerCompanies[crawler.crawler] || 'Unknown';
        const status = crawler.allowed ? '✅ Allowed' : '❌ Blocked';
        table.push([crawler.crawler, company, status]);
      }

      console.log(table.toString());
      console.log('');

      if (analysis.robots.sitemap) {
        console.log(chalk.green(`✅ Sitemap found: ${analysis.robots.sitemapUrl}`));
      } else {
        console.log(chalk.yellow('⚠️  No sitemap found'));
      }

    } catch (error: any) {
      spinner.fail('Check failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Check llms command
program
  .command('llms')
  .description('Check llms.txt file')
  .argument('<url>', 'URL to check')
  .action(async (url: string) => {
    const normalizedUrl = normalizeUrl(url);
    const spinner = ora('Checking llms.txt...').start();
    
    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl, {
        checkRobots: false,
        checkAgentsJson: false,
        checkSchema: false,
        checkContent: false
      });

      spinner.succeed('Check complete!');

      console.log('');
      console.log(chalk.bold('📄 llms.txt Analysis:'));
      console.log('');

      if (analysis.llmsTxt.exists) {
        console.log(chalk.green('✅ llms.txt found'));
        console.log('');
        
        if (analysis.llmsTxt.valid) {
          console.log(chalk.green('✅ Valid format'));
        } else {
          console.log(chalk.yellow('⚠️  Format issues detected'));
        }

        console.log('');
        console.log(chalk.bold('Sections:'));
        for (const section of analysis.llmsTxt.sections) {
          console.log(`  • ${section.title}: ${section.links} links`);
        }
      } else {
        console.log(chalk.red('❌ llms.txt not found'));
        console.log('');
        console.log('To create an llms.txt file, run:');
        console.log(chalk.cyan('  aio generate <url> --llms'));
      }

    } catch (error: any) {
      spinner.fail('Check failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Quick analyze command
program
  .command('quick')
  .description('Quick AI visibility check')
  .argument('<url>', 'URL to check')
  .action(async (url: string) => {
    const normalizedUrl = normalizeUrl(url);
    const spinner = ora(`Quick check for ${normalizedUrl}...`).start();
    
    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl);

      spinner.succeed('Check complete!');

      console.log('');
      console.log(chalk.bold('⚡ Quick AI Visibility Check'));
      console.log(chalk.gray('━'.repeat(40)));
      console.log('');

      const scoreColor = analysis.score.total >= 70 ? 'green' : 
                         analysis.score.total >= 40 ? 'yellow' : 'red';
      
      console.log(`Score: ${chalk[scoreColor].bold(`${analysis.score.total}/100`)}`);
      console.log('');

      const checks = [
        { name: 'robots.txt', pass: analysis.robots.exists },
        { name: 'llms.txt', pass: analysis.llmsTxt.exists },
        { name: 'agents.json', pass: analysis.agentsJson.exists },
        { name: 'Schema.org', pass: analysis.schema.exists },
        { name: 'Open Graph', pass: analysis.openGraph.exists },
        { name: 'HTTPS', pass: analysis.technical.https },
        { name: 'Mobile', pass: analysis.technical.mobile }
      ];

      for (const check of checks) {
        const icon = check.pass ? '✅' : '❌';
        console.log(`${icon} ${check.name}`);
      }

      console.log('');

    } catch (error: any) {
      spinner.fail('Check failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Monitor command
program
  .command('monitor')
  .description('Monitor AI visibility continuously')
  .argument('<url>', 'URL to monitor')
  .option('-i, --interval <seconds>', 'Check interval in seconds', '3600')
  .option('-o, --output <dir>', 'Output directory', './aio-monitor')
  .option('--alert-score <drop>', 'Alert on score drop', '10')
  .action(async (url: string, options: any) => {
    const normalizedUrl = normalizeUrl(url);
    const interval = parseInt(options.interval) * 1000;
    
    console.log(chalk.bold('🔍 AI Visibility Monitor'));
    console.log(chalk.gray('━'.repeat(40)));
    console.log('');
    console.log(`URL: ${normalizedUrl}`);
    console.log(`Interval: ${options.interval}s`);
    console.log(`Output: ${options.output}`);
    console.log('');
    console.log(chalk.yellow('Press Ctrl+C to stop monitoring'));
    console.log('');

    const monitor = new Monitor({
      url: normalizedUrl,
      interval,
      outputDir: options.output,
      onAlert: (alert) => {
        if (alert.severity === 'critical') {
          console.log(chalk.red(`\n🔴 ALERT: ${alert.message}`));
        } else if (alert.severity === 'warning') {
          console.log(chalk.yellow(`\n🟡 WARNING: ${alert.message}`));
        }
      }
    });

    await monitor.start();
  });

// Compare command
program
  .command('compare')
  .description('Compare AI visibility of multiple URLs')
  .argument('<urls...>', 'URLs to compare')
  .action(async (urls: string[]) => {
    const spinner = ora('Analyzing URLs...').start();
    
    try {
      const analyzer = new Analyzer();
      const results: { url: string; score: number; issues: number }[] = [];

      for (const url of urls) {
        const normalizedUrl = normalizeUrl(url);
        spinner.text = `Analyzing ${normalizedUrl}...`;
        const analysis = await analyzer.analyze(normalizedUrl);
        results.push({
          url: normalizedUrl,
          score: analysis.score.total,
          issues: analysis.issues.length
        });
      }

      spinner.succeed('Analysis complete!');

      console.log('');
      console.log(chalk.bold('📊 Comparison Results'));
      console.log(chalk.gray('━'.repeat(50)));
      console.log('');

      const table = new Table({
        head: ['URL', 'Score', 'Issues', 'Status'],
        colWidths: [30, 10, 10, 15]
      });

      results.sort((a, b) => b.score - a.score);

      for (const result of results) {
        const status = result.score >= 70 ? '✅ Good' : 
                       result.score >= 40 ? '⚠️ Fair' : '❌ Poor';
        table.push([result.url, `${result.score}/100`, result.issues, status]);
      }

      console.log(table.toString());
      console.log('');

      // Winner announcement
      const winner = results[0];
      console.log(chalk.green(`🏆 Best: ${winner.url} (${winner.score}/100)`));

    } catch (error: any) {
      spinner.fail('Comparison failed');
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// History command
program
  .command('history')
  .description('Show monitoring history')
  .option('-d, --dir <dir>', 'Monitor directory', './aio-monitor')
  .option('--csv', 'Export as CSV')
  .action((options: any) => {
    const reportPath = join(options.dir, 'monitor-report.json');
    
    if (!existsSync(reportPath)) {
      console.log(chalk.red('No monitoring data found. Run `aio monitor` first.'));
      return;
    }

    const report = JSON.parse(require('fs').readFileSync(reportPath, 'utf-8'));

    if (options.csv) {
      console.log('timestamp,score');
      for (const entry of report.scoreHistory) {
        console.log(`${entry.timestamp},${entry.score}`);
      }
      return;
    }

    console.log(chalk.bold('📊 Monitoring History'));
    console.log(chalk.gray('━'.repeat(40)));
    console.log('');
    console.log(`URL: ${report.url}`);
    console.log(`Checks: ${report.checksCount}`);
    console.log(`Current Score: ${report.currentScore}/100`);
    console.log('');

    if (report.scoreHistory.length > 0) {
      console.log(chalk.bold('Score History:'));
      const recent = report.scoreHistory.slice(-10);
      for (const entry of recent) {
        const date = new Date(entry.timestamp).toLocaleString();
        const bar = '█'.repeat(Math.floor(entry.score / 5));
        console.log(`  ${date} | ${bar} ${entry.score}`);
      }
    }

    if (report.alerts.length > 0) {
      console.log('');
      console.log(chalk.bold('Recent Alerts:'));
      const recent = report.alerts.slice(-5);
      for (const alert of recent) {
        const icon = alert.severity === 'critical' ? '🔴' : 
                     alert.severity === 'warning' ? '🟡' : 'ℹ️';
        console.log(`  ${icon} ${alert.message}`);
      }
    }
  });

// Dashboard command
program
  .command('dashboard')
  .description('Start web dashboard')
  .option('-p, --port <port>', 'Port number', '3000')
  .action((options: any) => {
    const port = parseInt(options.port);
    console.log(chalk.bold('🌐 Starting AI Visibility Dashboard...'));
    console.log('');
    startDashboard(port);
    console.log(chalk.green(`✅ Dashboard running at http://localhost:${port}`));
    console.log('');
    console.log(chalk.gray('Press Ctrl+C to stop'));
  });

// Config command
program
  .command('config')
  .description('Show or update configuration')
  .option('--show', 'Show current configuration')
  .option('--setup', 'Interactive setup')
  .option('--set <key=value>', 'Set a configuration value')
  .action((options: any) => {
    if (options.show) {
      const config = loadConfig();
      console.log('');
      console.log(chalk.bold('⚙️  Current Configuration'));
      console.log(chalk.gray('━'.repeat(40)));
      console.log('');
      console.log(chalk.bold('API Keys:'));
      console.log(`  OpenAI:    ${config.openaiApiKey ? '✅ Configured' : '❌ Not set'}`);
      console.log(`  Anthropic: ${config.anthropicApiKey ? '✅ Configured' : '❌ Not set'}`);
      console.log(`  Google:    ${config.googleApiKey ? '✅ Configured' : '❌ Not set'}`);
      console.log('');
      console.log(chalk.bold('Settings:'));
      console.log(`  AI Analysis: ${config.aiAnalysisEnabled ? '✅ Enabled' : '❌ Disabled'}`);
      console.log(`  AI Model:    ${config.aiAnalysisModel}`);
      console.log(`  Port:        ${config.port}`);
      console.log('');
      console.log(chalk.bold('Scoring Weights:'));
      console.log(`  Crawler Access:   ${config.scoring.crawlerAccess * 100}%`);
      console.log(`  Structured Data:  ${config.scoring.structuredData * 100}%`);
      console.log(`  Content Quality:  ${config.scoring.contentQuality * 100}%`);
      console.log(`  Technical:        ${config.scoring.technical * 100}%`);
      console.log('');
      console.log(chalk.gray('Config file: .env'));
      console.log('');
      return;
    }

    if (options.set) {
      const [key, value] = options.set.split('=');
      if (!key || !value) {
        console.log(chalk.red('Invalid format. Use: --set KEY=VALUE'));
        return;
      }

      const envPath = join(process.cwd(), '.env');
      let envContent = '';
      
      if (existsSync(envPath)) {
        envContent = readFileSync(envPath, 'utf-8');
      }

      // Update or add the key
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, `${key}=${value}`);
      } else {
        envContent += `\n${key}=${value}`;
      }

      writeFileSync(envPath, envContent.trim() + '\n');
      console.log(chalk.green(`✅ Set ${key}=${value}`));
      return;
    }

    if (options.setup) {
      console.log('');
      console.log(chalk.bold('⚙️  AISEO Setup Wizard'));
      console.log(chalk.gray('━'.repeat(40)));
      console.log('');
      console.log('To configure AISEO, create a .env file with the following:');
      console.log('');
      console.log(chalk.cyan('# Required for AI-enhanced analysis'));
      console.log(chalk.cyan('OPENAI_API_KEY=sk-...'));
      console.log(chalk.cyan('# OR'));
      console.log(chalk.cyan('ANTHROPIC_API_KEY=sk-ant-...'));
      console.log(chalk.cyan('# OR'));
      console.log(chalk.cyan('GOOGLE_API_KEY=AIza...'));
      console.log('');
      console.log(chalk.cyan('# Optional settings'));
      console.log(chalk.cyan('AI_ANALYSIS_ENABLED=true'));
      console.log(chalk.cyan('PORT=3000'));
      console.log('');
      console.log('Quick setup:');
      console.log(chalk.green('  cp .env.example .env'));
      console.log(chalk.green('  nano .env'));
      console.log('');
      return;
    }

    // Default: show help
    console.log('');
    console.log(chalk.bold('⚙️  Configuration Commands:'));
    console.log('');
    console.log('  aiseo config --show     Show current config');
    console.log('  aiseo config --set KEY=VALUE  Set a value');
    console.log('  aiseo config --setup    Setup wizard');
    console.log('');
  });

// Check command - verify setup
program
  .command('check')
  .description('Check system requirements and configuration')
  .action(() => {
    console.log('');
    console.log(chalk.bold('🔍 System Check'));
    console.log(chalk.gray('━'.repeat(40)));
    console.log('');

    // Node.js version
    const nodeVersion = process.version;
    const major = parseInt(nodeVersion.slice(1).split('.')[0]);
    console.log(`Node.js: ${major >= 18 ? '✅' : '❌'} ${nodeVersion} ${major < 18 ? '(requires 18+)' : ''}`);

    // Config file
    const envExists = existsSync(join(process.cwd(), '.env'));
    console.log(`Config:  ${envExists ? '✅ .env found' : '⚠️  No .env file (using defaults)'}`);

    // API keys
    const config = loadConfig();
    const hasKey = hasValidApiKey();
    console.log(`API Key: ${hasKey ? '✅ Configured' : '⚠️  Not set (AI analysis disabled)'}`);

    // Dependencies
    try {
      require('axios');
      console.log('axios:   ✅');
    } catch {
      console.log('axios:   ❌ Run: npm install');
    }

    try {
      require('cheerio');
      console.log('cheerio: ✅');
    } catch {
      console.log('cheerio: ❌ Run: npm install');
    }

    try {
      require('express');
      console.log('express: ✅');
    } catch {
      console.log('express: ❌ Run: npm install');
    }

    console.log('');
    
    if (!hasKey) {
      console.log(chalk.yellow('💡 Tip: Add an API key for AI-enhanced analysis:'));
      console.log(chalk.cyan('   aiseo config --set DEEPSEEK_API_KEY=sk-...'));
    }

    console.log('');
  });

// AI Analyze command
program
  .command('ai-analyze')
  .description('AI-powered deep analysis (requires API key)')
  .argument('<url>', 'URL to analyze')
  .option('--provider <provider>', 'AI provider to use (deepseek, openai, anthropic, google, mistral, groq)')
  .action(async (url: string, options: any) => {
    const normalizedUrl = normalizeUrl(url);
    
    // Check if AI is available
    if (!isAIAvailable()) {
      console.log('');
      console.log(chalk.red('❌ No AI API key configured'));
      console.log('');
      console.log('To use AI analysis, add an API key:');
      console.log('');
      console.log(chalk.cyan('  # DeepSeek (Recommended - cheapest)'));
      console.log(chalk.cyan('  aiseo config --set DEEPSEEK_API_KEY=sk-...'));
      console.log('');
      console.log(chalk.cyan('  # OpenAI'));
      console.log(chalk.cyan('  aiseo config --set OPENAI_API_KEY=sk-...'));
      console.log('');
      console.log(chalk.cyan('  # Anthropic'));
      console.log(chalk.cyan('  aiseo config --set ANTHROPIC_API_KEY=sk-ant-...'));
      console.log('');
      return;
    }

    const providerInfo = getProviderInfo();
    console.log('');
    console.log(chalk.bold(`🤖 AI-Powered Analysis (${providerInfo.provider}/${providerInfo.model})`));
    console.log(chalk.gray('━'.repeat(50)));
    console.log('');

    const spinner = ora(`Fetching ${normalizedUrl}...`).start();

    try {
      // First do regular analysis
      const analyzer = new Analyzer();
      spinner.text = 'Running standard analysis...';
      const analysis = await analyzer.analyze(normalizedUrl);
      
      spinner.text = 'Running AI analysis...';
      
      // Then enhance with AI
      const aiResult = await analyzeWithAI({
        url: normalizedUrl,
        title: analysis.title,
        description: analysis.description,
        content: analysis.description || '',
        schema: analysis.schema.data,
        robotsStatus: analysis.robots.exists ? 'Found' : 'Missing',
        hasLlmsTxt: analysis.llmsTxt.exists,
        hasAgentsJson: analysis.agentsJson.exists
      });

      spinner.succeed('Analysis complete!');

      // Display results
      console.log('');
      console.log(chalk.bold('📊 Standard Score:'), `${analysis.score.total}/100`);
      console.log(chalk.bold('🤖 AI Score:'), `${aiResult.contentScore}/100`);
      console.log('');
      
      console.log(chalk.bold('📝 Summary:'));
      console.log(`   ${aiResult.summary}`);
      console.log('');

      if (aiResult.keywords.length > 0) {
        console.log(chalk.bold('🔑 Keywords:'));
        console.log(`   ${aiResult.keywords.join(', ')}`);
        console.log('');
      }

      if (aiResult.aiVisibilityTips.length > 0) {
        console.log(chalk.bold('💡 AI Visibility Tips:'));
        for (const tip of aiResult.aiVisibilityTips) {
          console.log(`   • ${tip}`);
        }
        console.log('');
      }

      if (aiResult.readabilityFeedback) {
        console.log(chalk.bold('📖 Readability:'));
        console.log(`   ${aiResult.readabilityFeedback}`);
        console.log('');
      }

      if (aiResult.missingTopics.length > 0) {
        console.log(chalk.bold('📌 Missing Topics:'));
        for (const topic of aiResult.missingTopics) {
          console.log(`   • ${topic}`);
        }
        console.log('');
      }

    } catch (error: any) {
      spinner.fail('AI Analysis failed');
      console.error(chalk.red(`Error: ${error.message}`));
    }
  });

// AI Generate command
program
  .command('ai-generate')
  .description('AI-powered content generation (requires API key)')
  .argument('<url>', 'URL to analyze')
  .option('--type <type>', 'Content type (llms-txt, schema, suggestions)', 'suggestions')
  .action(async (url: string, options: any) => {
    const normalizedUrl = normalizeUrl(url);
    
    if (!isAIAvailable()) {
      console.log(chalk.red('❌ No AI API key configured. Run: aiseo config --set DEEPSEEK_API_KEY=sk-...'));
      return;
    }

    const providerInfo = getProviderInfo();
    console.log('');
    console.log(chalk.bold(`🤖 AI Content Generation (${providerInfo.provider})`));
    console.log(chalk.gray('━'.repeat(50)));

    const spinner = ora('Analyzing...').start();

    try {
      const analyzer = new Analyzer();
      const analysis = await analyzer.analyze(normalizedUrl);

      spinner.text = 'Generating with AI...';

      const { generateContentSuggestions, generateLlmsTxtWithAI } = require('../modules/ai-analysis/ai-analyzer');

      if (options.type === 'llms-txt') {
        const llmsTxt = await generateLlmsTxtWithAI({
          name: analysis.title,
          url: normalizedUrl,
          description: analysis.description,
          pages: [{ title: analysis.title, url: normalizedUrl, description: analysis.description }]
        });

        spinner.succeed('Generated!');
        console.log('');
        console.log(chalk.bold('📄 Generated llms.txt:'));
        console.log('');
        console.log(llmsTxt);
        
        // Save to file
        writeFileSync('llms.txt', llmsTxt);
        console.log('');
        console.log(chalk.green('✅ Saved to llms.txt'));
        
      } else {
        const suggestions = await generateContentSuggestions({
          url: normalizedUrl,
          title: analysis.title,
          description: analysis.description,
          contentType: 'website'
        });

        spinner.succeed('Generated!');
        console.log('');
        console.log(chalk.bold('💡 AI Suggestions:'));
        console.log('');
        for (let i = 0; i < suggestions.length; i++) {
          console.log(`   ${i + 1}. ${suggestions[i]}`);
        }
      }

      console.log('');
    } catch (error: any) {
      spinner.fail('Failed');
      console.error(chalk.red(`Error: ${error.message}`));
    }
  });

program.parse();
