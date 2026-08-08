// Web Crawler - Fetches and parses web pages

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import * as cheerio from 'cheerio';
import { PageAnalysis } from './types';

export interface CrawlResult {
  url: string;
  statusCode: number;
  headers: Record<string, string>;
  html: string;
  $: cheerio.CheerioAPI;
  loadTime: number;
}

export interface FetchOptions {
  timeout?: number;
  followRedirects?: boolean;
  maxRedirects?: number;
  userAgent?: string;
}

const DEFAULT_USER_AGENT = 'Mozilla/5.0 (compatible; AIO-Optimizer/1.0; +https://aio-optimizer.com)';

export class WebCrawler {
  private client: AxiosInstance;

  constructor(options?: FetchOptions) {
    this.client = axios.create({
      timeout: options?.timeout || 30000,
      maxRedirects: options?.maxRedirects || 5,
      headers: {
        'User-Agent': options?.userAgent || DEFAULT_USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
      },
      validateStatus: (status) => status < 500
    });
  }

  async fetch(url: string): Promise<CrawlResult> {
    const startTime = Date.now();
    
    try {
      const response: AxiosResponse = await this.client.get(url);
      const loadTime = Date.now() - startTime;
      const $ = cheerio.load(response.data);

      return {
        url,
        statusCode: response.status,
        headers: response.headers as Record<string, string>,
        html: response.data,
        $,
        loadTime
      };
    } catch (error: any) {
      throw new Error(`Failed to fetch ${url}: ${error.message}`);
    }
  }

  async fetchRobotsTxt(url: string): Promise<string | null> {
    try {
      const robotsUrl = new URL('/robots.txt', url).toString();
      const response = await this.client.get(robotsUrl);
      return response.status === 200 ? response.data : null;
    } catch {
      return null;
    }
  }

  async fetchLlmsTxt(url: string): Promise<string | null> {
    try {
      const llmsUrl = new URL('/llms.txt', url).toString();
      const response = await this.client.get(llmsUrl);
      return response.status === 200 ? response.data : null;
    } catch {
      return null;
    }
  }

  async fetchAgentsJson(url: string): Promise<any | null> {
    try {
      const agentsUrl = new URL('/.well-known/agents.json', url).toString();
      const response = await this.client.get(agentsUrl);
      return response.status === 200 ? response.data : null;
    } catch {
      return null;
    }
  }

  async fetchWithHeaders(url: string): Promise<{ headers: Record<string, string>; status: number }> {
    const response = await this.client.head(url);
    return {
      headers: response.headers as Record<string, string>,
      status: response.status
    };
  }

  extractTitle($: cheerio.CheerioAPI): string {
    return $('title').text().trim() || 
           $('meta[property="og:title"]').attr('content') || 
           $('h1').first().text().trim() || 
           '';
  }

  extractDescription($: cheerio.CheerioAPI): string {
    return $('meta[name="description"]').attr('content') || 
           $('meta[property="og:description"]').attr('content') || 
           $('meta[name="twitter:description"]').attr('content') || 
           '';
  }

  extractMetaTags($: cheerio.CheerioAPI): Record<string, string> {
    const metaTags: Record<string, string> = {};
    $('meta').each((_, el) => {
      const name = $(el).attr('name') || $(el).attr('property') || $(el).attr('http-equiv');
      const content = $(el).attr('content');
      if (name && content) {
        metaTags[name] = content;
      }
    });
    return metaTags;
  }

  extractLinks($: cheerio.CheerioAPI): string[] {
    const links: string[] = [];
    $('a[href]').each((_, el) => {
      const href = $(el).attr('href');
      if (href) links.push(href);
    });
    return links;
  }

  extractImages($: cheerio.CheerioAPI): { src: string; alt: string }[] {
    const images: { src: string; alt: string }[] = [];
    $('img').each((_, el) => {
      images.push({
        src: $(el).attr('src') || '',
        alt: $(el).attr('alt') || ''
      });
    });
    return images;
  }

  extractJsonLd($: cheerio.CheerioAPI): any[] {
    const schemas: any[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const content = $(el).html();
        if (content) {
          schemas.push(JSON.parse(content));
        }
      } catch (e) {
        // Invalid JSON-LD
      }
    });
    return schemas;
  }

  extractText($: cheerio.CheerioAPI): string {
    // Remove script and style elements
    $('script, style, nav, header, footer, aside').remove();
    return $('body').text().replace(/\s+/g, ' ').trim();
  }

  extractMainContent($: cheerio.CheerioAPI): string {
    // Try to find main content area
    const mainSelectors = ['main', 'article', '[role="main"]', '#content', '.content', '#main', '.main'];
    
    for (const selector of mainSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        return element.text().replace(/\s+/g, ' ').trim();
      }
    }
    
    // Fallback to body
    return this.extractText($);
  }
}
