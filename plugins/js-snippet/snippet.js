/**
 * AI Visibility Optimizer - JavaScript Snippet
 * Add this script to any website for instant AI optimization
 * 
 * Usage:
 * <script src="https://cdn.aio-optimizer.com/snippet.js" data-site-id="YOUR_ID"></script>
 * 
 * Or inline:
 * <script>
 * (function(w,d,s,id){...})(window,document,'script','aio-snippet');
 * </script>
 */

(function(window, document) {
  'use strict';

  const AIO = {
    version: '1.0.0',
    siteId: null,
    config: {
      autoOptimize: true,
      generateSchema: true,
      generateMeta: true,
      generateLlms: true
    },

    // Initialize
    init: function(options) {
      this.siteId = options.siteId || this.getScriptParam('site-id');
      this.config = { ...this.config, ...options };

      if (this.config.autoOptimize) {
        this.optimize();
      }

      return this;
    },

    // Get parameter from script tag
    getScriptParam: function(name) {
      const scripts = document.querySelectorAll('script[src*="aio-optimizer"]');
      for (const script of scripts) {
        const value = script.getAttribute('data-' + name);
        if (value) return value;
      }
      return null;
    },

    // Main optimization function
    optimize: function() {
      if (this.config.generateSchema) {
        this.addSchema();
      }
      if (this.config.generateMeta) {
        this.optimizeMeta();
      }
      this.addAISignals();
      console.log('[AIO] AI Visibility Optimizer initialized');
    },

    // Add Schema.org JSON-LD
    addSchema: function(customSchema) {
      const schema = customSchema || this.detectAndGenerateSchema();
      if (schema) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.text = JSON.stringify(schema);
        document.head.appendChild(script);
        console.log('[AIO] Schema.org markup added');
      }
      return this;
    },

    // Detect page type and generate appropriate schema
    detectAndGenerateSchema: function() {
      const url = window.location.href;
      const title = document.title;
      const description = this.getMetaContent('description');
      const image = this.getMetaContent('og:image') || this.getImageFromPage();
      const author = this.getMetaContent('author');

      // Detect page type
      if (url.includes('/product') || document.querySelector('[itemtype*="Product"]')) {
        return this.generateProductSchema(title, description, image);
      }

      if (url.includes('/faq') || document.querySelector('.faq, .FAQ')) {
        return this.generateFAQSchema();
      }

      // Default to Article
      return this.generateArticleSchema(title, description, url, image, author);
    },

    // Generate Article schema
    generateArticleSchema: function(title, description, url, image, author) {
      return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': title,
        'description': description,
        'url': url,
        'image': image,
        'author': author ? {
          '@type': 'Person',
          'name': author
        } : undefined,
        'datePublished': this.getMetaContent('article:published_time') || new Date().toISOString(),
        'dateModified': this.getMetaContent('article:modified_time') || new Date().toISOString(),
        'publisher': {
          '@type': 'Organization',
          'name': document.domain,
          'logo': {
            '@type': 'ImageObject',
            'url': this.getMetaContent('og:image') || ''
          }
        }
      };
    },

    // Generate Product schema
    generateProductSchema: function(title, description, image) {
      return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        'name': title,
        'description': description,
        'image': image
      };
    },

    // Generate FAQ schema
    generateFAQSchema: function() {
      const faqs = [];
      const faqElements = document.querySelectorAll('.faq-item, .faq-question, [itemtype*="Question"]');
      
      faqElements.forEach(function(el) {
        const question = el.querySelector('.question, h3, h4, dt');
        const answer = el.querySelector('.answer, p, dd');
        
        if (question && answer) {
          faqs.push({
            '@type': 'Question',
            'name': question.textContent.trim(),
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': answer.textContent.trim()
            }
          });
        }
      });

      return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': faqs
      };
    },

    // Optimize meta tags
    optimizeMeta: function() {
      // Ensure basic meta tags exist
      this.ensureMeta('description', this.getPageDescription());
      this.ensureMeta('og:title', document.title, 'property');
      this.ensureMeta('og:description', this.getPageDescription(), 'property');
      this.ensureMeta('og:url', window.location.href, 'property');
      this.ensureMeta('og:type', 'website', 'property');
      this.ensureMeta('twitter:card', 'summary_large_image');
      this.ensureMeta('twitter:title', document.title);
      this.ensureMeta('twitter:description', this.getPageDescription());

      console.log('[AIO] Meta tags optimized');
      return this;
    },

    // Add AI-specific signals
    addAISignals: function() {
      // Add content-signal meta tag
      this.ensureMeta('content-signal', 'ai-train=yes, search=yes, ai-input=yes');

      // Add semantic structure hints
      this.addSemanticHints();
      
      console.log('[AIO] AI signals added');
      return this;
    },

    // Add semantic structure hints
    addSemanticHints: function() {
      // Add role="main" if not present
      const main = document.querySelector('main, [role="main"], #content, .content');
      if (main && !main.getAttribute('role')) {
        main.setAttribute('role', 'main');
      }

      // Add aria-labels to images without alt
      const images = document.querySelectorAll('img:not([alt])');
      images.forEach(function(img) {
        const src = img.src || '';
        const filename = src.split('/').pop().replace(/\.[^/.]+$/, '');
        img.setAttribute('alt', filename.replace(/[-_]/g, ' '));
      });
    },

    // Helper: Get meta content
    getMetaContent: function(name) {
      const meta = document.querySelector(
        `meta[name="${name}"], meta[property="${name}"], meta[itemprop="${name}"]`
      );
      return meta ? meta.getAttribute('content') : '';
    },

    // Helper: Ensure meta tag exists
    ensureMeta: function(name, content, attribute) {
      attribute = attribute || 'name';
      let meta = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }
      
      if (content) {
        meta.setAttribute('content', content);
      }
    },

    // Helper: Get image from page
    getImageFromPage: function() {
      const ogImage = this.getMetaContent('og:image');
      if (ogImage) return ogImage;

      const img = document.querySelector('article img, .content img, main img');
      return img ? img.src : '';
    },

    // Helper: Get page description
    getPageDescription: function() {
      const meta = this.getMetaContent('description');
      if (meta) return meta;

      const ogDesc = this.getMetaContent('og:description');
      if (ogDesc) return ogDesc;

      // Try to get first paragraph
      const firstP = document.querySelector('article p, .content p, main p');
      if (firstP) {
        return firstP.textContent.substring(0, 160).trim();
      }

      return '';
    },

    // Generate markdown version of page
    generateMarkdown: function() {
      const title = document.title;
      const description = this.getPageDescription();
      const mainContent = document.querySelector('article, main, [role="main"], .content');
      
      let markdown = `# ${title}\n\n`;
      markdown += `> ${description}\n\n`;
      
      if (mainContent) {
        // Simple HTML to Markdown conversion
        let content = mainContent.innerHTML;
        content = content.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
        content = content.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
        content = content.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');
        content = content.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');
        content = content.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');
        content = content.replace(/<[^>]+>/g, '');
        content = content.replace(/\n{3,}/g, '\n\n');
        markdown += content.trim();
      }

      return markdown;
    },

    // Send data to API
    syncWithAPI: function(callback) {
      const data = {
        url: window.location.href,
        title: document.title,
        description: this.getPageDescription(),
        timestamp: new Date().toISOString()
      };

      // Send to AIO API if configured
      if (this.siteId) {
        fetch('https://api.aio-optimizer.com/v1/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId: this.siteId, ...data })
        })
        .then(response => response.json())
        .then(result => {
          if (callback) callback(null, result);
        })
        .catch(error => {
          console.error('[AIO] Sync failed:', error);
          if (callback) callback(error);
        });
      }

      return this;
    }
  };

  // Auto-initialize
  const scriptTag = document.currentScript;
  if (scriptTag) {
    const siteId = scriptTag.getAttribute('data-site-id');
    const autoOptimize = scriptTag.getAttribute('data-auto-optimize') !== 'false';
    
    if (siteId || autoOptimize) {
      AIO.init({ siteId, autoOptimize });
    }
  }

  // Expose globally
  window.AIO = AIO;

})(window, document);
