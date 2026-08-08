// AI Analysis Module - Uses LLM APIs for enhanced content analysis

import axios from 'axios';
import { getConfig, getAvailableApiKey } from '../../config/config';

export interface AIAnalysisResult {
  summary: string;
  keywords: string[];
  aiVisibilityTips: string[];
  contentScore: number;
  readabilityFeedback: string;
  missingTopics: string[];
}

// DeepSeek API
async function callDeepSeek(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    'https://api.deepseek.com/v1/chat/completions',
    {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in AI search engine optimization (AISEO). Analyze websites and provide actionable advice for improving visibility in AI search engines like ChatGPT, Gemini, Claude, and Perplexity. Be concise and specific.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.choices[0].message.content;
}

// OpenAI API
async function callOpenAI(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in AI search engine optimization (AISEO). Analyze websites and provide actionable advice for improving visibility in AI search engines. Be concise and specific.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.choices[0].message.content;
}

// Anthropic API
async function callAnthropic(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: 'claude-3-haiku-20240307',
      max_tokens: 1500,
      system: 'You are an expert in AI search engine optimization (AISEO). Be concise and specific.',
      messages: [
        { role: 'user', content: prompt }
      ]
    },
    {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.content[0].text;
}

// Google Gemini API
async function callGoogle(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      contents: [{
        parts: [{
          text: `You are an expert in AI search engine optimization (AISEO). Be concise and specific.\n\n${prompt}`
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1500
      }
    }
  );

  return response.data.candidates[0].content.parts[0].text;
}

// Mistral API
async function callMistral(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    'https://api.mistral.ai/v1/chat/completions',
    {
      model: 'mistral-small',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in AI search engine optimization (AISEO). Be concise and specific.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.choices[0].message.content;
}

// Groq API
async function callGroq(prompt: string, apiKey: string): Promise<string> {
  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in AI search engine optimization (AISEO). Be concise and specific.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 1500
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data.choices[0].message.content;
}

// Main dispatcher
async function callAI(prompt: string): Promise<string> {
  const apiConfig = getAvailableApiKey();
  
  if (!apiConfig) {
    throw new Error('No API key configured. Set one in .env file: DEEPSEEK_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, GOOGLE_API_KEY, MISTRAL_API_KEY, or GROQ_API_KEY');
  }

  const { provider, key } = apiConfig;

  switch (provider) {
    case 'deepseek':
      return callDeepSeek(prompt, key);
    case 'openai':
      return callOpenAI(prompt, key);
    case 'anthropic':
      return callAnthropic(prompt, key);
    case 'google':
      return callGoogle(prompt, key);
    case 'mistral':
      return callMistral(prompt, key);
    case 'groq':
      return callGroq(prompt, key);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

// Parse JSON from AI response
function parseJSONFromResponse(response: string): any {
  // Try to extract JSON from markdown code blocks
  const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[1].trim());
  }
  
  // Try direct JSON parse
  try {
    return JSON.parse(response);
  } catch {
    // Try to find JSON object in the response
    const objectMatch = response.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      return JSON.parse(objectMatch[0]);
    }
    return null;
  }
}

// Analyze page content with AI
export async function analyzeWithAI(pageData: {
  url: string;
  title: string;
  description: string;
  content: string;
  schema: any;
  robotsStatus: string;
  hasLlmsTxt: boolean;
  hasAgentsJson: boolean;
}): Promise<AIAnalysisResult> {
  const prompt = `Analyze this website for AI search engine visibility:

URL: ${pageData.url}
Title: ${pageData.title}
Description: ${pageData.description}
Has robots.txt: Yes
Has llms.txt: ${pageData.hasLlmsTxt ? 'Yes' : 'No'}
Has agents.json: ${pageData.hasAgentsJson ? 'Yes' : 'No'}
Schema.org: ${JSON.stringify(pageData.schema)}

Content preview (first 2000 chars):
${pageData.content.substring(0, 2000)}

Respond in JSON format:
{
  "summary": "Brief analysis of AI visibility (2-3 sentences)",
  "keywords": ["keyword1", "keyword2", ...],
  "aiVisibilityTips": ["tip1", "tip2", ...],
  "contentScore": 0-100,
  "readabilityFeedback": "How readable is this for AI? (1-2 sentences)",
  "missingTopics": ["topic1", "topic2", ...]
}`;

  try {
    const response = await callAI(prompt);
    const parsed = parseJSONFromResponse(response);
    
    if (parsed) {
      return {
        summary: parsed.summary || 'Analysis completed',
        keywords: parsed.keywords || [],
        aiVisibilityTips: parsed.aiVisibilityTips || [],
        contentScore: parsed.contentScore || 50,
        readabilityFeedback: parsed.readabilityFeedback || 'No feedback available',
        missingTopics: parsed.missingTopics || []
      };
    }

    return {
      summary: response.substring(0, 300),
      keywords: [],
      aiVisibilityTips: [],
      contentScore: 50,
      readabilityFeedback: 'Could not parse structured response',
      missingTopics: []
    };
  } catch (error: any) {
    return {
      summary: `AI analysis failed: ${error.message}`,
      keywords: [],
      aiVisibilityTips: [],
      contentScore: 0,
      readabilityFeedback: 'Analysis unavailable',
      missingTopics: []
    };
  }
}

// Generate optimized content suggestions
export async function generateContentSuggestions(pageData: {
  url: string;
  title: string;
  description: string;
  contentType: string;
}): Promise<string[]> {
  const prompt = `I have a ${pageData.contentType} page:
URL: ${pageData.url}
Title: ${pageData.title}
Description: ${pageData.description}

Give me 5 specific, actionable suggestions to make this page more visible to AI search engines (ChatGPT, Gemini, Claude, Perplexity).

Return as JSON array of strings:
["suggestion1", "suggestion2", ...]`;

  try {
    const response = await callAI(prompt);
    const parsed = parseJSONFromResponse(response);
    
    if (Array.isArray(parsed)) {
      return parsed;
    }
    
    return ['Could not parse suggestions'];
  } catch (error: any) {
    return [`Error: ${error.message}`];
  }
}

// Generate llms.txt content
export async function generateLlmsTxtWithAI(siteData: {
  name: string;
  url: string;
  description: string;
  pages: { title: string; url: string; description: string }[];
}): Promise<string> {
  const prompt = `Generate an llms.txt file for this website:

Site Name: ${siteData.name}
URL: ${siteData.url}
Description: ${siteData.description}

Pages:
${siteData.pages.map(p => `- ${p.title} (${p.url}): ${p.description}`).join('\n')}

Create a well-structured llms.txt following the standard format:
1. H1 with site name
2. Blockquote with description
3. Sections with links to pages

Return the markdown content directly (no code blocks).`;

  try {
    return await callAI(prompt);
  } catch (error: any) {
    return `# ${siteData.name}\n\n> ${siteData.description}\n\n## Pages\n\n${siteData.pages.map(p => `- [${p.title}](${p.url})`).join('\n')}`;
  }
}

// Check if AI analysis is available
export function isAIAvailable(): boolean {
  return getAvailableApiKey() !== null;
}

// Get current provider info
export function getProviderInfo(): { provider: string; model: string } {
  const config = getConfig();
  return {
    provider: config.aiAnalysisProvider,
    model: config.aiAnalysisModel
  };
}
