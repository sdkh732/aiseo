// llms.txt Analyzer - Validates and analyzes LLM-friendly content

import { LlmsTxtAnalysis } from '../../core/types';

interface LlmsSection {
  title: string;
  content: string;
  links: { name: string; url: string; description?: string }[];
}

export function parseLlmsTxt(content: string): LlmsSection[] {
  const sections: LlmsSection[] = [];
  let currentSection: LlmsSection | null = null;

  const lines = content.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    // H1 - Main title
    if (trimmed.startsWith('# ')) {
      currentSection = {
        title: trimmed.replace('# ', ''),
        content: '',
        links: []
      };
      sections.push(currentSection);
      continue;
    }

    // H2 - Section header
    if (trimmed.startsWith('## ')) {
      currentSection = {
        title: trimmed.replace('## ', ''),
        content: '',
        links: []
      };
      sections.push(currentSection);
      continue;
    }

    // Blockquote - Description
    if (trimmed.startsWith('>')) {
      if (currentSection) {
        currentSection.content += trimmed.replace(/^>\s*/, '') + ' ';
      }
      continue;
    }

    // Link - [name](url): description
    const linkMatch = trimmed.match(/^-\s*\[([^\]]+)\]\(([^)]+)\)(?::\s*(.*))?$/);
    if (linkMatch && currentSection) {
      currentSection.links.push({
        name: linkMatch[1],
        url: linkMatch[2],
        description: linkMatch[3]
      });
      continue;
    }

    // Regular content
    if (trimmed && currentSection && !trimmed.startsWith('#')) {
      currentSection.content += trimmed + ' ';
    }
  }

  return sections;
}

export function validateLlmsTxt(content: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check for H1
  if (!content.includes('# ')) {
    errors.push('Missing H1 title');
  }

  // Check for blockquote description
  if (!content.includes('>')) {
    errors.push('Missing blockquote description');
  }

  // Check for valid links
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const links = content.match(linkRegex);
  if (!links || links.length === 0) {
    errors.push('No links found - llms.txt should contain links to detailed content');
  }

  // Check for markdown format
  if (!content.includes('#') && !content.includes('[') && !content.includes(']')) {
    errors.push('Content does not appear to be valid Markdown');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function analyzeLlmsTxt(content: string | null): LlmsTxtAnalysis {
  if (!content) {
    return {
      exists: false,
      valid: false,
      sections: [],
      issues: ['llms.txt file not found'],
      recommendations: [
        'Create an llms.txt file at your site root',
        'Include a clear title and description',
        'Add links to your most important content in Markdown format'
      ]
    };
  }

  const validation = validateLlmsTxt(content);
  const sections = parseLlmsTxt(content);

  const issues: string[] = [...validation.errors];
  const recommendations: string[] = [];

  // Check for description
  const hasDescription = sections.some(s => s.content.trim().length > 0);
  if (!hasDescription) {
    issues.push('No description found in llms.txt');
    recommendations.push('Add a blockquote description after the H1 title');
  }

  // Check for links
  const totalLinks = sections.reduce((sum, s) => sum + s.links.length, 0);
  if (totalLinks === 0) {
    issues.push('No links found in llms.txt');
    recommendations.push('Add links to your important content pages');
  }

  // Check for Optional section
  const hasOptional = sections.some(s => s.title.toLowerCase() === 'optional');
  if (!hasOptional) {
    recommendations.push('Consider adding an "Optional" section for secondary content');
  }

  // Check for Docs section
  const hasDocs = sections.some(s => s.title.toLowerCase().includes('doc'));
  if (!hasDocs) {
    recommendations.push('Consider adding a "Docs" section for documentation links');
  }

  return {
    exists: true,
    valid: validation.valid,
    content,
    sections: sections.map(s => ({
      title: s.title,
      links: s.links.length
    })),
    issues,
    recommendations
  };
}

export function generateLlmsTxt(
  siteName: string,
  description: string,
  sections: {
    title: string;
    links: { name: string; url: string; description?: string }[];
  }[]
): string {
  const lines: string[] = [];

  // Title
  lines.push(`# ${siteName}`);
  lines.push('');

  // Description
  lines.push(`> ${description}`);
  lines.push('');

  // Sections
  for (const section of sections) {
    lines.push(`## ${section.title}`);
    lines.push('');

    for (const link of section.links) {
      if (link.description) {
        lines.push(`- [${link.name}](${link.url}): ${link.description}`);
      } else {
        lines.push(`- [${link.name}](${link.url})`);
      }
    }

    lines.push('');
  }

  return lines.join('\n');
}

export function generateLlmsFullTxt(
  siteName: string,
  description: string,
  pages: {
    title: string;
    url: string;
    content: string;
  }[]
): string {
  const lines: string[] = [];

  lines.push(`# ${siteName} - Full Context`);
  lines.push('');
  lines.push(`> ${description}`);
  lines.push('');
  lines.push('> This file contains the full content of all pages for LLM context.');
  lines.push('');

  for (const page of pages) {
    lines.push(`## ${page.title}`);
    lines.push('');
    lines.push(`Source: ${page.url}`);
    lines.push('');
    lines.push(page.content);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}
