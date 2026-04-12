import type { KeywordData, TitleSuggestion, FAQItem, ComparisonTable, ExternalLink, ImageSuggestion, SERPCompetitor, SEOMetadata } from '../types';

const API_KEY = process.env.GEMINI_API_KEY;
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

async function callGemini(prompt: string): Promise<string> {
  if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY') {
    throw new Error('Please set a valid GEMINI_API_KEY in your .env.local file');
  }
  const res = await fetch(`${API_URL}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data: GeminiResponse = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  return text;
}

function extractJSON(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const bracketMatch = text.match(/[\[{][\s\S]*[\]}]/);
  if (bracketMatch) return bracketMatch[0].trim();
  return text.trim();
}

export async function researchKeywords(niche: string): Promise<KeywordData[]> {
  const prompt = `You are an SEO keyword research expert. For the niche "${niche}", find 10 trending, easy-to-rank keywords.

For each keyword, provide realistic estimates for:
- searchVolume: monthly search volume estimate (e.g. "2,400" or "12,100")
- difficulty: "Easy", "Medium", or "Hard" (focus on Easy and Medium)
- trend: "Rising", "Stable", or "Declining" (focus on Rising)
- cpc: estimated cost per click (e.g. "$0.85")
- intent: "Informational", "Commercial", "Transactional", or "Navigational"

Focus on long-tail keywords that are easier to rank for and have good search intent.

Return ONLY a JSON array (no markdown fences, no extra text):
[{"keyword":"...","searchVolume":"...","difficulty":"...","trend":"...","cpc":"...","intent":"..."}]`;

  const text = await callGemini(prompt);
  return JSON.parse(extractJSON(text)) as KeywordData[];
}

export async function generateTitles(keyword: string, niche: string): Promise<TitleSuggestion[]> {
  const prompt = `You are an SEO title expert. Generate 8 compelling blog post titles for the keyword "${keyword}" in the niche "${niche}".

Each title should:
- Include the exact keyword naturally
- Be under 60 characters when possible
- Use power words for CTR
- Match search intent

Provide different title types: How-To, Listicle, Question, Comparison, Guide, etc.

Score each title from 1-100 based on SEO effectiveness.

Return ONLY a JSON array:
[{"title":"...","score":85,"type":"How-To"}]`;

  const text = await callGemini(prompt);
  return JSON.parse(extractJSON(text)) as TitleSuggestion[];
}

export async function writeBlogContent(
  title: string,
  keyword: string,
  niche: string,
  template: string,
  existingPosts: Array<{ title: string; keyword: string }>
): Promise<{
  content: string;
  htmlContent: string;
  faqs: FAQItem[];
  comparisonTables: ComparisonTable[];
  externalLinks: ExternalLink[];
  imageSuggestions: ImageSuggestion[];
}> {
  const internalLinkContext = existingPosts.length > 0
    ? `\nExisting blog posts for internal linking:\n${existingPosts.map(p => `- "${p.title}" (keyword: ${p.keyword})`).join('\n')}`
    : '';

  const prompt = `You are an expert SEO content writer. Write a comprehensive, high-quality blog post.

Title: "${title}"
Focus Keyword: "${keyword}"
Niche: ${niche}
Template Style: ${template}
${internalLinkContext}

REQUIREMENTS:
1. Write 1,500-2,500 words of genuinely helpful, original content
2. Use the focus keyword naturally 5-8 times throughout
3. Structure with proper H2 and H3 headings (use ## and ### in markdown)
4. Include a compelling introduction with the keyword in the first 100 words
5. Add a comparison table where relevant
6. Include 5 FAQ items with detailed answers
7. Suggest 3-5 authoritative external sources to link to
8. Suggest 3-4 image placements with SEO-optimized alt text
9. Use short paragraphs (2-3 sentences max)
10. Include transition words and varied sentence structures
11. End with a strong conclusion and call-to-action

Return ONLY a JSON object (no markdown fences):
{
  "content": "The full blog post in markdown format...",
  "faqs": [{"question":"...","answer":"..."}],
  "comparisonTables": [{"headers":["Feature","Option A","Option B"],"rows":[["Price","$10","$20"]]}],
  "externalLinks": [{"anchorText":"...","url":"https://example.com","source":"Source Name","type":"Expert"}],
  "imageSuggestions": [{"altText":"...","placement":"After introduction","description":"...","suggestedPrompt":"..."}]
}`;

  const text = await callGemini(prompt);
  const parsed = JSON.parse(extractJSON(text));

  // Convert markdown content to HTML
  const htmlContent = markdownToHtml(parsed.content || '');

  return {
    content: parsed.content || '',
    htmlContent,
    faqs: parsed.faqs || [],
    comparisonTables: parsed.comparisonTables || [],
    externalLinks: parsed.externalLinks || [],
    imageSuggestions: parsed.imageSuggestions || [],
  };
}

export async function generateSEOMetadata(
  title: string,
  keyword: string,
  content: string
): Promise<SEOMetadata> {
  const contentSnippet = content.substring(0, 500);
  const prompt = `Generate comprehensive SEO metadata for this blog post.

Title: "${title}"
Focus Keyword: "${keyword}"
Content Preview: "${contentSnippet}..."

Return ONLY a JSON object:
{
  "metaTitle": "Under 60 chars, include keyword near front",
  "metaDescription": "150-160 chars, compelling with keyword and CTA",
  "ogTitle": "Engaging social title under 60 chars",
  "ogDescription": "Social description optimized for sharing",
  "ogType": "article",
  "canonicalUrl": "/blog/${keyword.toLowerCase().replace(/\s+/g, '-')}",
  "focusKeyword": "${keyword}",
  "secondaryKeywords": ["related keyword 1", "related keyword 2", "related keyword 3"]
}`;

  const text = await callGemini(prompt);
  return JSON.parse(extractJSON(text)) as SEOMetadata;
}

export async function analyzeSERP(keyword: string): Promise<SERPCompetitor[]> {
  const prompt = `Analyze what the top-ranking pages for "${keyword}" would typically look like.

Provide realistic SERP competitor analysis for the top 5 positions, estimating:
- title format and length
- typical word count
- number of headings
- number of images

Return ONLY a JSON array:
[{"position":1,"title":"Example top result title","url":"https://example.com/page","wordCount":"2,500","headings":12,"images":8}]`;

  const text = await callGemini(prompt);
  return JSON.parse(extractJSON(text)) as SERPCompetitor[];
}

export async function checkOriginality(content: string): Promise<{
  score: number;
  flags: string[];
  suggestions: string[];
}> {
  const snippet = content.substring(0, 2000);
  const prompt = `Analyze the following content for originality and potential duplicate content issues.

Content: "${snippet}..."

Check for:
1. Generic/overused phrases
2. Common template patterns
3. Cliché openings or closings
4. Areas that could be more unique

Return ONLY a JSON object:
{
  "score": 85,
  "flags": ["list of potential issues"],
  "suggestions": ["list of improvement suggestions"]
}`;

  const text = await callGemini(prompt);
  return JSON.parse(extractJSON(text));
}

function markdownToHtml(md: string): string {
  let html = md;
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
  // Lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
  // Paragraphs
  html = html.replace(/\n\n/g, '</p><p>');
  html = '<p>' + html + '</p>';
  // Clean up
  html = html.replace(/<p>\s*<(h[1-3]|ul|ol)/g, '<$1');
  html = html.replace(/<\/(h[1-3]|ul|ol)>\s*<\/p>/g, '</$1>');
  html = html.replace(/<p>\s*<\/p>/g, '');

  return html;
}
