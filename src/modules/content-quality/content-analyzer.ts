// Content Quality Analyzer - E-E-A-T, Readability, AI-friendliness

import { ContentQualityAnalysis } from '../../core/types';
import * as cheerio from 'cheerio';

// Syllable counting for readability
function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 3) return 1;
  
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

// Calculate Flesch-Kincaid readability score
function calculateReadabilityScore(text: string): number {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.split(/\s+/).filter(w => w.length > 0);
  
  if (sentences.length === 0 || words.length === 0) return 0;
  
  const totalSyllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
  
  const avgSentenceLength = words.length / sentences.length;
  const avgSyllablesPerWord = totalSyllables / words.length;
  
  // Flesch Reading Ease formula
  const score = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllablesPerWord);
  
  return Math.max(0, Math.min(100, score));
}

// Check for author information
function hasAuthorInfo($: cheerio.CheerioAPI): boolean {
  const authorSelectors = [
    '[rel="author"]',
    '.author',
    '.byline',
    '[itemprop="author"]',
    'meta[name="author"]',
    '[data-author]'
  ];
  
  return authorSelectors.some(selector => $(selector).length > 0);
}

// Check for date information
function hasDateInfo($: cheerio.CheerioAPI): boolean {
  const dateSelectors = [
    'time',
    '[datetime]',
    '.date',
    '.published',
    '.updated',
    '[itemprop="datePublished"]',
    '[itemprop="dateModified"]',
    'meta[property="article:published_time"]',
    'meta[property="article:modified_time"]'
  ];
  
  return dateSelectors.some(selector => $(selector).length > 0);
}

// Check for sources/references
function hasSources($: cheerio.CheerioAPI): boolean {
  const sourceSelectors = [
    'cite',
    '.citation',
    '.reference',
    '.source',
    '[role="doc-bibliography"]',
    'sup a[href]'
  ];
  
  return sourceSelectors.some(selector => $(selector).length > 0);
}

// Check for definitions
function hasDefinitions($: cheerio.CheerioAPI): boolean {
  const definitionSelectors = [
    'dfn',
    '.definition',
    '[role="definition"]',
    'dl dt',
    '.glossary'
  ];
  
  return definitionSelectors.some(selector => $(selector).length > 0);
}

// Check for examples
function hasExamples($: cheerio.CheerioAPI): boolean {
  const exampleSelectors = [
    '.example',
    '[role="example"]',
    'pre code',
    '.code-example',
    '.demo'
  ];
  
  return exampleSelectors.some(selector => $(selector).length > 0);
}

// Calculate E-E-A-T score
function calculateEEAT($: cheerio.CheerioAPI): ContentQualityAnalysis['eeat'] {
  let expertise = 0;
  let experience = 0;
  let authority = 0;
  let trust = 0;

  // Expertise signals
  if (hasAuthorInfo($)) expertise += 25;
  if ($('[itemprop="author"]').length > 0) expertise += 15;
  if ($('.credentials').length > 0 || $('[class*="expert"]').length > 0) expertise += 20;
  if ($('h1, h2, h3').text().match(/how to|guide|tutorial|expert/i)) expertise += 10;

  // Experience signals
  if (hasDateInfo($)) experience += 20;
  if ($('.updated').length > 0) experience += 15;
  if (textContainsFirstPerson($)) experience += 15;
  if ($('.case-study, .example, .story').length > 0) experience += 20;

  // Authority signals
  if (hasSources($)) authority += 25;
  if ($('a[href*="wikipedia"], a[href*="gov"], a[href*="edu"]').length > 0) authority += 20;
  if ($('[rel="external"]').length > 0) authority += 10;
  if ($('.organization, [itemprop="organization"]').length > 0) authority += 15;

  // Trust signals
  if ($('a[href*="privacy"], a[href*="terms"]').length > 0) trust += 15;
  if ($('.contact, [itemprop="contact"]').length > 0) trust += 15;
  if ($('meta[http-equiv="Content-Security-Policy"]').length > 0) trust += 10;
  if ($('.about, [href*="about"]').length > 0) trust += 10;

  return {
    expertise: Math.min(100, expertise),
    experience: Math.min(100, experience),
    authority: Math.min(100, authority),
    trust: Math.min(100, trust),
    total: Math.min(100, (expertise + experience + authority + trust) / 4)
  };
}

// Check for first-person language
function textContainsFirstPerson($: cheerio.CheerioAPI): boolean {
  const text = $('body').text().toLowerCase();
  const firstPersonWords = ['i ', 'my ', 'we ', 'our ', 'me ', 'us '];
  return firstPersonWords.some(word => text.includes(word));
}

// Calculate AI-friendliness score
function calculateAIFriendliness($: cheerio.CheerioAPI): number {
  let score = 0;

  // Check for clear headings
  const headings = $('h1, h2, h3, h4, h5, h6');
  if (headings.length >= 3) score += 15;

  // Check for lists
  const lists = $('ul, ol');
  if (lists.length > 0) score += 10;

  // Check for tables
  const tables = $('table');
  if (tables.length > 0) score += 10;

  // Check for short paragraphs
  const paragraphs = $('p');
  const shortParagraphs = paragraphs.filter((_, el) => {
    const text = $(el).text();
    return text.length > 0 && text.length < 300;
  });
  if (shortParagraphs.length > paragraphs.length / 2) score += 10;

  // Check for definitions
  if (hasDefinitions($)) score += 15;

  // Check for examples
  if (hasExamples($)) score += 15;

  // Check for FAQ structure
  if ($('[itemtype*="FAQPage"]').length > 0 || $('dt, dd').length > 0) score += 10;

  // Check for clear language (no jargon overload)
  const text = $('body').text();
  const words = text.split(/\s+/);
  const complexWords = words.filter(w => countSyllables(w) >= 4);
  if (complexWords.length / words.length < 0.2) score += 15;

  return Math.min(100, score);
}

export function analyzeContentQuality($: cheerio.CheerioAPI, url: string): ContentQualityAnalysis {
  // Extract main content
  const mainContent = $('main, article, [role="main"], #content, .content').first();
  const text = mainContent.length > 0 ? mainContent.text() : $('body').text();
  
  // Count basic metrics
  const words = text.split(/\s+/).filter(w => w.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = $('p').toArray().filter(p => $(p).text().trim().length > 0);

  // Calculate scores
  const readabilityScore = calculateReadabilityScore(text);
  const eeat = calculateEEAT($);
  const aiFriendliness = calculateAIFriendliness($);

  // Check for structured data in content
  const hasStructuredData = $('script[type="application/ld+json"]').length > 0;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    readabilityScore: Math.round(readabilityScore),
    hasAuthor: hasAuthorInfo($),
    hasDate: hasDateInfo($),
    hasSources: hasSources($),
    hasDefinitions: hasDefinitions($),
    hasExamples: hasExamples($),
    hasStructuredData,
    eeat,
    aiFriendliness
  };
}

// Get readability level description
export function getReadabilityLevel(score: number): string {
  if (score >= 90) return 'Very Easy';
  if (score >= 80) return 'Easy';
  if (score >= 70) return 'Fairly Easy';
  if (score >= 60) return 'Standard';
  if (score >= 50) return 'Fairly Difficult';
  if (score >= 30) return 'Difficult';
  return 'Very Difficult';
}

// Generate content improvement suggestions
export function getContentSuggestions(analysis: ContentQualityAnalysis): string[] {
  const suggestions: string[] = [];

  if (analysis.wordCount < 300) {
    suggestions.push('Content is too short. Aim for at least 300 words for better AI understanding.');
  }

  if (analysis.readabilityScore < 50) {
    suggestions.push('Content is difficult to read. Use shorter sentences and simpler words.');
  }

  if (!analysis.hasAuthor) {
    suggestions.push('Add author information to improve E-E-A-T signals.');
  }

  if (!analysis.hasDate) {
    suggestions.push('Add publication/modification date for freshness signals.');
  }

  if (!analysis.hasSources) {
    suggestions.push('Add sources/references to improve authority.');
  }

  if (analysis.eeat.total < 50) {
    suggestions.push('Improve E-E-A-T signals: add author bio, credentials, and sources.');
  }

  if (analysis.aiFriendliness < 50) {
    suggestions.push('Make content more AI-friendly: use clear headings, lists, and definitions.');
  }

  return suggestions;
}
