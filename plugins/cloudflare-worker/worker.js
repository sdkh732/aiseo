// AI Visibility Optimizer - Cloudflare Worker
// Deploy this worker to optimize your site for AI crawlers

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const userAgent = request.headers.get('user-agent') || '';

    // Handle llms.txt requests
    if (url.pathname === '/llms.txt') {
      return this.handleLlmsTxt(env);
    }

    // Handle agents.json requests
    if (url.pathname === '/.well-known/agents.json') {
      return this.handleAgentsJson(env);
    }

    // Handle llms-full.txt requests
    if (url.pathname === '/llms-full.txt') {
      return this.handleLlmsFullTxt(env);
    }

    // Check if request is from an AI crawler
    if (this.isAICrawler(userAgent)) {
      return this.handleAICrawler(request, env);
    }

    // Regular request - pass through with AI headers
    const response = await fetch(request);
    return this.addAIHeaders(response);
  },

  // AI Crawlers list
  AI_CRAWLERS: [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
    'ClaudeBot', 'Claude-Web', 'Anthropic-AI',
    'PerplexityBot', 'Google-Extended', 'GoogleOther',
    'Meta-ExternalAgent', 'Amazonbot', 'Bytespider',
    'Cohere-ai', 'CCBot'
  ],

  // Check if user agent is an AI crawler
  isAICrawler(userAgent) {
    return this.AI_CRAWLERS.some(crawler => 
      userAgent.toLowerCase().includes(crawler.toLowerCase())
    );
  },

  // Handle llms.txt request
  async handleLlmsTxt(env) {
    const siteName = env.SITE_NAME || 'Website';
    const siteUrl = env.SITE_URL || 'https://example.com';
    const siteDescription = env.SITE_DESCRIPTION || 'A website';

    const content = `# ${siteName}

> ${siteDescription}

## Documentation

- [Home](${siteUrl}): Main page
- [About](${siteUrl}/about): About us
- [Contact](${siteUrl}/contact): Contact information

## AI Access

This site is optimized for AI visibility.
- robots.txt: ${siteUrl}/robots.txt
- llms.txt: ${siteUrl}/llms.txt
- agents.json: ${siteUrl}/.well-known/agents.json
`;

    return new Response(content, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*'
      }
    });
  },

  // Handle llms-full.txt request
  async handleLlmsFullTxt(env) {
    const siteName = env.SITE_NAME || 'Website';
    const siteUrl = env.SITE_URL || 'https://example.com';
    const siteDescription = env.SITE_DESCRIPTION || 'A website';

    // Fetch actual content from origin
    const pages = await this.fetchSiteContent(env);

    let content = `# ${siteName} - Full Context

> ${siteDescription}

> This file contains the full content of all pages for LLM context.

`;

    for (const page of pages) {
      content += `## ${page.title}

Source: ${page.url}

${page.content}

---

`;
    }

    return new Response(content, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*'
      }
    });
  },

  // Handle agents.json request
  async handleAgentsJson(env) {
    const siteName = env.SITE_NAME || 'Website';
    const siteUrl = env.SITE_URL || 'https://example.com';
    const siteDescription = env.SITE_DESCRIPTION || 'A website';

    const agentsJson = {
      '$schema': 'https://agentprotocol.ai/schemas/agents.json',
      'version': '1.0.0',
      'siteInfo': {
        'name': siteName,
        'description': siteDescription,
        'logoUrl': `${siteUrl}/logo.png`,
        'primaryUrl': siteUrl
      },
      'aiContent': {
        'llmsTxt': `${siteUrl}/llms.txt`,
        'llmsFullTxt': `${siteUrl}/llms-full.txt`,
        'markdownPages': {
          'description': 'Append .md to any page URL for markdown version',
          'examples': [
            `${siteUrl}/index.md`,
            `${siteUrl}/about.md`
          ]
        }
      },
      'capabilities': [
        {
          'name': 'GetLLMContext',
          'description': 'Returns curated content for AI/LLM consumption',
          'endpoint': `${siteUrl}/llms.txt`,
          'method': 'GET',
          'contentType': 'text/markdown'
        },
        {
          'name': 'GetFullContext',
          'description': 'Returns full expanded content for larger context windows',
          'endpoint': `${siteUrl}/llms-full.txt`,
          'method': 'GET',
          'contentType': 'text/markdown'
        }
      ]
    };

    return new Response(JSON.stringify(agentsJson, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*'
      }
    });
  },

  // Handle AI crawler requests
  async handleAICrawler(request, env) {
    // Fetch the original response
    const response = await fetch(request);
    
    // Clone and modify for AI
    const modifiedResponse = new Response(response.body, response);
    modifiedResponse.headers.set('X-AIO-Optimized', 'true');
    modifiedResponse.headers.set('Content-Signal', 'ai-train=yes, search=yes, ai-input=yes');
    
    return modifiedResponse;
  },

  // Add AI-friendly headers to response
  addAIHeaders(response) {
    const newResponse = new Response(response.body, response);
    newResponse.headers.set('Content-Signal', 'ai-train=yes, search=yes, ai-input=yes');
    newResponse.headers.set('Link', '</llms.txt>; rel="alternate"; type="text/markdown"; title="LLM Context"');
    return newResponse;
  },

  // Fetch site content (simplified - in production, use actual content)
  async fetchSiteContent(env) {
    // This is a placeholder - in production, you would fetch actual content
    return [
      {
        title: 'Home',
        url: env.SITE_URL || 'https://example.com',
        content: 'Welcome to our website.'
      }
    ];
  }
};
