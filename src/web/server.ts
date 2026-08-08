// Web Dashboard - AI Visibility Optimizer

import express, { Request, Response } from 'express';
import path from 'path';
import { Analyzer } from '../core/analyzer';
import { Generator } from '../modules/generator/file-generator';
import { Monitor } from '../modules/monitor/monitor';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
const analyzer = new Analyzer();
const monitors: Map<string, Monitor> = new Map();

// Analyze URL
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
    const analysis = await analyzer.analyze(normalizedUrl);
    res.json(analysis);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate files
app.post('/api/generate', async (req: Request, res: Response) => {
  try {
    const { url, options } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
    const analysis = await analyzer.analyze(normalizedUrl);

    const generator = new Generator({
      siteName: analysis.title || 'Website',
      siteUrl: normalizedUrl,
      siteDescription: analysis.description || ''
    });

    const files = await generator.generate(analysis, {
      llmsTxt: true,
      agentsJson: true,
      schema: true,
      robotsTxt: true,
      markdown: true,
      outputDir: './output',
      ...options
    });

    res.json({ success: true, files });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start monitoring
app.post('/api/monitor/start', async (req: Request, res: Response) => {
  try {
    const { url, interval = 3600 } = req.body;
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;

    if (monitors.has(normalizedUrl)) {
      return res.json({ message: 'Monitor already running', url: normalizedUrl });
    }

    const monitor = new Monitor({
      url: normalizedUrl,
      interval: interval * 1000,
      outputDir: `./aio-monitor/${new URL(normalizedUrl).hostname}`
    });

    monitors.set(normalizedUrl, monitor);
    await monitor.start();

    res.json({ success: true, message: 'Monitor started', url: normalizedUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Stop monitoring
app.post('/api/monitor/stop', (req: Request, res: Response) => {
  const { url } = req.body;
  const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;

  const monitor = monitors.get(normalizedUrl);
  if (monitor) {
    monitor.stop();
    monitors.delete(normalizedUrl);
    res.json({ success: true, message: 'Monitor stopped' });
  } else {
    res.status(404).json({ error: 'Monitor not found' });
  }
});

// Get monitor status
app.get('/api/monitor/status', (req: Request, res: Response) => {
  const statuses = Array.from(monitors.entries()).map(([url, monitor]) => ({
    url,
    report: monitor.getReport()
  }));
  res.json(statuses);
});

// Get monitor history
app.get('/api/monitor/history/:hostname', (req: Request, res: Response) => {
  const { hostname } = req.params;
  const url = `https://${hostname}`;
  const monitor = monitors.get(url);

  if (monitor) {
    res.json(monitor.getScoreHistory());
  } else {
    res.json([]);
  }
});

// Compare URLs
app.post('/api/compare', async (req: Request, res: Response) => {
  try {
    const { urls } = req.body;
    if (!urls || !Array.isArray(urls)) {
      return res.status(400).json({ error: 'URLs array is required' });
    }

    const results = [];
    for (const url of urls) {
      const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
      const analysis = await analyzer.analyze(normalizedUrl);
      results.push({
        url: normalizedUrl,
        title: analysis.title,
        score: analysis.score,
        issues: analysis.issues.length,
        robots: analysis.robots.exists,
        llmsTxt: analysis.llmsTxt.exists,
        agentsJson: analysis.agentsJson.exists,
        schema: analysis.schema.exists
      });
    }

    res.json(results);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve dashboard
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

export function startDashboard(port?: number) {
  const p = port || PORT;
  app.listen(p, () => {
    console.log(`\n🌐 AI Visibility Dashboard running at http://localhost:${p}\n`);
  });
  return app;
}

// Start if run directly
if (require.main === module) {
  startDashboard();
}
