// Structured Data Analyzer - Schema.org, Open Graph, Twitter Cards

import { SchemaAnalysis, OpenGraphAnalysis, TwitterCardAnalysis, SemanticHtmlAnalysis } from '../../core/types';
import * as cheerio from 'cheerio';

// Schema.org Types
const SCHEMA_TYPES = [
  'Article', 'NewsArticle', 'BlogPosting', 'TechArticle', 'ScholarlyArticle',
  'Product', 'Offer', 'AggregateRating',
  'Organization', 'Corporation', 'LocalBusiness', 'Restaurant',
  'WebSite', 'WebPage', 'CollectionPage', 'AboutPage', 'ContactPage',
  'BreadcrumbList', 'ListItem',
  'FAQPage', 'Question', 'Answer',
  'HowTo', 'HowToStep', 'HowToDirection',
  'Event', 'BusinessEvent', 'MusicEvent',
  'Recipe', 'NutritionInformation',
  'VideoObject', 'ImageObject', 'AudioObject',
  'Person', 'PostalAddress', 'ContactPoint',
  'Review', 'Rating', 'AggregateRating',
  'ItemList', 'Dataset', 'SoftwareApplication'
];

export function extractJsonLd($: cheerio.CheerioAPI): any[] {
  const schemas: any[] = [];
  
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const content = $(el).html();
      if (content) {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          schemas.push(...parsed);
        } else {
          schemas.push(parsed);
        }
      }
    } catch (e) {
      // Invalid JSON-LD
    }
  });

  return schemas;
}

export function validateSchema(schema: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!schema['@context']) {
    errors.push('Missing @context');
  } else if (!schema['@context'].includes('schema.org')) {
    errors.push('Invalid @context - should include schema.org');
  }

  if (!schema['@type']) {
    errors.push('Missing @type');
  } else if (!SCHEMA_TYPES.includes(schema['@type'])) {
    errors.push(`Unknown @type: ${schema['@type']}`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function analyzeSchema($: cheerio.CheerioAPI): SchemaAnalysis {
  const schemas = extractJsonLd($);
  
  if (schemas.length === 0) {
    return {
      exists: false,
      types: [],
      valid: false,
      coverage: 0,
      errors: ['No Schema.org JSON-LD found'],
      data: []
    };
  }

  const types = schemas.map(s => s['@type']).filter(Boolean);
  const allErrors: string[] = [];
  let validCount = 0;

  for (const schema of schemas) {
    const validation = validateSchema(schema);
    if (validation.valid) validCount++;
    allErrors.push(...validation.errors);
  }

  // Calculate coverage based on types found
  const coverage = Math.min(100, (types.length / 3) * 100);

  return {
    exists: true,
    types,
    valid: allErrors.length === 0,
    coverage,
    errors: allErrors,
    data: schemas
  };
}

// Open Graph Analysis
export function analyzeOpenGraph($: cheerio.CheerioAPI): OpenGraphAnalysis {
  const ogTags: Record<string, string> = {};
  
  $('meta[property^="og:"]').each((_, el) => {
    const property = $(el).attr('property');
    const content = $(el).attr('content');
    if (property && content) {
      ogTags[property.replace('og:', '')] = content;
    }
  });

  const hasTitle = !!ogTags['title'];
  const hasDescription = !!ogTags['description'];
  const hasImage = !!ogTags['image'];
  const hasUrl = !!ogTags['url'];
  const hasType = !!ogTags['type'];
  const hasSiteName = !!ogTags['site_name'];

  const checks = [hasTitle, hasDescription, hasImage, hasUrl, hasType, hasSiteName];
  const completeness = (checks.filter(Boolean).length / checks.length) * 100;

  return {
    exists: Object.keys(ogTags).length > 0,
    title: hasTitle,
    description: hasDescription,
    image: hasImage,
    url: hasUrl,
    type: hasType,
    siteName: hasSiteName,
    completeness,
    data: ogTags
  };
}

// Twitter Cards Analysis
export function analyzeTwitterCards($: cheerio.CheerioAPI): TwitterCardAnalysis {
  const twitterTags: Record<string, string> = {};
  
  $('meta[name^="twitter:"]').each((_, el) => {
    const name = $(el).attr('name');
    const content = $(el).attr('content');
    if (name && content) {
      twitterTags[name.replace('twitter:', '')] = content;
    }
  });

  const hasCard = !!twitterTags['card'];
  const hasTitle = !!twitterTags['title'];
  const hasDescription = !!twitterTags['description'];
  const hasImage = !!twitterTags['image'];

  const checks = [hasCard, hasTitle, hasDescription, hasImage];
  const completeness = (checks.filter(Boolean).length / checks.length) * 100;

  return {
    exists: Object.keys(twitterTags).length > 0,
    card: hasCard,
    title: hasTitle,
    description: hasDescription,
    image: hasImage,
    completeness,
    data: twitterTags
  };
}

// Semantic HTML Analysis
export function analyzeSemanticHtml($: cheerio.CheerioAPI): SemanticHtmlAnalysis {
  const hasMain = $('main').length > 0;
  const hasArticle = $('article').length > 0;
  const hasNav = $('nav').length > 0;
  const hasHeader = $('header').length > 0;
  const hasFooter = $('footer').length > 0;
  const hasSection = $('section').length > 0;

  // Check heading hierarchy
  const headings = $('h1, h2, h3, h4, h5, h6').toArray();
  let headingHierarchy = true;
  let lastLevel = 0;
  
  for (const heading of headings) {
    const level = parseInt(heading.tagName.replace('h', ''));
    if (level > lastLevel + 1 && lastLevel > 0) {
      headingHierarchy = false;
      break;
    }
    lastLevel = level;
  }

  const headingCount = headings.length;
  const ariaLabels = $('[aria-label]').length;
  const imagesWithAlt = $('img[alt]').length;
  const imagesWithoutAlt = $('img:not([alt])').length;

  // Calculate score
  let score = 0;
  if (hasMain) score += 20;
  if (hasArticle) score += 15;
  if (hasNav) score += 10;
  if (hasHeader) score += 10;
  if (hasFooter) score += 5;
  if (hasSection) score += 10;
  if (headingHierarchy) score += 15;
  if (ariaLabels > 0) score += 10;
  if (imagesWithAlt > 0 && imagesWithoutAlt === 0) score += 5;

  return {
    hasMain,
    hasArticle,
    hasNav,
    hasHeader,
    hasFooter,
    hasSection,
    headingHierarchy,
    headingCount,
    ariaLabels,
    imagesWithAlt,
    imagesWithoutAlt,
    score: Math.min(100, score)
  };
}

// Generate Schema.org JSON-LD
export function generateSchema(type: string, data: Record<string, any>): any {
  const baseSchema = {
    '@context': 'https://schema.org',
    '@type': type
  };

  return { ...baseSchema, ...data };
}

export function generateArticleSchema(data: {
  title: string;
  description: string;
  url: string;
  image?: string;
  author?: string;
  datePublished?: string;
  dateModified?: string;
}): any {
  return generateSchema('Article', {
    headline: data.title,
    description: data.description,
    url: data.url,
    image: data.image,
    author: data.author ? {
      '@type': 'Person',
      name: data.author
    } : undefined,
    datePublished: data.datePublished,
    dateModified: data.dateModified || data.datePublished,
    publisher: {
      '@type': 'Organization',
      name: 'Website Name'
    }
  });
}

export function generateProductSchema(data: {
  name: string;
  description: string;
  image?: string;
  price?: string;
  currency?: string;
  availability?: string;
  brand?: string;
  rating?: number;
  reviewCount?: number;
}): any {
  return generateSchema('Product', {
    name: data.name,
    description: data.description,
    image: data.image,
    brand: data.brand ? {
      '@type': 'Brand',
      name: data.brand
    } : undefined,
    offers: data.price ? {
      '@type': 'Offer',
      price: data.price,
      priceCurrency: data.currency || 'USD',
      availability: data.availability || 'https://schema.org/InStock'
    } : undefined,
    aggregateRating: data.rating ? {
      '@type': 'AggregateRating',
      ratingValue: data.rating,
      reviewCount: data.reviewCount || 1
    } : undefined
  });
}

export function generateOrganizationSchema(data: {
  name: string;
  url: string;
  logo?: string;
  description?: string;
  sameAs?: string[];
}): any {
  return generateSchema('Organization', {
    name: data.name,
    url: data.url,
    logo: data.logo,
    description: data.description,
    sameAs: data.sameAs
  });
}

export function generateWebSiteSchema(data: {
  name: string;
  url: string;
  searchUrl?: string;
}): any {
  return generateSchema('WebSite', {
    name: data.name,
    url: data.url,
    potentialAction: data.searchUrl ? {
      '@type': 'SearchAction',
      target: `${data.searchUrl}?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    } : undefined
  });
}

export function generateFAQSchema(questions: {
  question: string;
  answer: string;
}[]): any {
  return generateSchema('FAQPage', {
    mainEntity: questions.map(q => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer
      }
    }))
  });
}

export function generateBreadcrumbSchema(items: {
  name: string;
  url: string;
}[]): any {
  return generateSchema('BreadcrumbList', {
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  });
}
