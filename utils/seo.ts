import type { BlogPost, ReadabilityScore, SEOScore } from '../types';

export function analyzeReadability(content: string): ReadabilityScore {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = content.split(/\s+/).filter(w => w.length > 0);
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 0);
  const headings = (content.match(/^#{1,3}\s/gm) || []).length;
  const syllableCount = words.reduce((acc, w) => acc + countSyllables(w), 0);

  // Flesch-Kincaid readability
  const avgSentenceLen = sentences.length > 0 ? words.length / sentences.length : 0;
  const avgSyllables = words.length > 0 ? syllableCount / words.length : 0;
  const fleschScore = Math.max(0, Math.min(100,
    206.835 - (1.015 * avgSentenceLen) - (84.6 * avgSyllables)
  ));

  // Heading structure score
  const headingScore = headings >= 5 ? 100 : headings >= 3 ? 75 : headings >= 1 ? 50 : 20;

  // Paragraph length score
  const avgParaLen = paragraphs.length > 0
    ? paragraphs.reduce((acc, p) => acc + p.split(/\s+/).length, 0) / paragraphs.length
    : 0;
  const paraScore = avgParaLen <= 60 ? 100 : avgParaLen <= 100 ? 75 : avgParaLen <= 150 ? 50 : 25;

  // Sentence length score
  const sentenceScore = avgSentenceLen <= 20 ? 100 : avgSentenceLen <= 25 ? 80 : avgSentenceLen <= 30 ? 60 : 40;

  // Passive voice estimation
  const passivePatterns = /\b(was|were|been|being|is|are|am)\s+\w+ed\b/gi;
  const passiveMatches = (content.match(passivePatterns) || []).length;
  const passiveRatio = sentences.length > 0 ? passiveMatches / sentences.length : 0;
  const passiveScore = passiveRatio <= 0.1 ? 100 : passiveRatio <= 0.2 ? 75 : passiveRatio <= 0.3 ? 50 : 25;

  // Transition words
  const transitionList = [
    'however', 'therefore', 'moreover', 'furthermore', 'additionally',
    'consequently', 'meanwhile', 'nevertheless', 'in addition', 'for example',
    'in contrast', 'on the other hand', 'as a result', 'in conclusion',
    'first', 'second', 'third', 'finally', 'next', 'then', 'also',
    'besides', 'indeed', 'specifically', 'importantly',
  ];
  const lowerContent = content.toLowerCase();
  const transitionCount = transitionList.filter(t => lowerContent.includes(t)).length;
  const transitionScore = transitionCount >= 8 ? 100 : transitionCount >= 5 ? 80 : transitionCount >= 3 ? 60 : 30;

  // Keyword density (placeholder — actual keyword density needs the keyword)
  const keywordDensity = 0;

  const overall = Math.round(
    (fleschScore * 0.2 + headingScore * 0.15 + paraScore * 0.15 +
      sentenceScore * 0.15 + passiveScore * 0.15 + transitionScore * 0.2)
  );

  return {
    overall,
    fleschKincaid: Math.round(fleschScore),
    keywordDensity,
    headingStructure: headingScore,
    paragraphLength: paraScore,
    sentenceLength: sentenceScore,
    passiveVoice: passiveScore,
    transitionWords: transitionScore,
  };
}

export function analyzeSEO(post: BlogPost): SEOScore {
  const { content, selectedKeyword, seoMetadata, faqs, comparisonTables, internalLinks, externalLinks, imageSuggestions, schemaMarkup } = post;
  const keyword = selectedKeyword?.keyword || '';
  const lowerContent = content.toLowerCase();
  const lowerKeyword = keyword.toLowerCase();

  // Title optimization
  const titleScore = (() => {
    if (!post.selectedTitle) return 0;
    let s = 50;
    if (post.selectedTitle.toLowerCase().includes(lowerKeyword)) s += 25;
    if (post.selectedTitle.length <= 60) s += 15;
    if (post.selectedTitle.length >= 30) s += 10;
    return Math.min(100, s);
  })();

  // Meta description
  const metaScore = (() => {
    if (!seoMetadata?.metaDescription) return 0;
    let s = 50;
    if (seoMetadata.metaDescription.toLowerCase().includes(lowerKeyword)) s += 25;
    if (seoMetadata.metaDescription.length >= 120 && seoMetadata.metaDescription.length <= 160) s += 25;
    return Math.min(100, s);
  })();

  // Keyword usage
  const keywordCount = lowerKeyword ? (lowerContent.match(new RegExp(lowerKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length : 0;
  const wordCount = content.split(/\s+/).length;
  const density = wordCount > 0 ? (keywordCount / wordCount) * 100 : 0;
  const keywordScore = density >= 0.5 && density <= 2.5 ? 100 : density > 0 ? 60 : 0;

  // Heading structure
  const h2Count = (content.match(/^## /gm) || []).length;
  const h3Count = (content.match(/^### /gm) || []).length;
  const headingScore = h2Count >= 3 && h3Count >= 2 ? 100 : h2Count >= 2 ? 70 : h2Count >= 1 ? 40 : 10;

  // Content length
  const lengthScore = wordCount >= 2000 ? 100 : wordCount >= 1500 ? 85 : wordCount >= 1000 ? 65 : wordCount >= 500 ? 40 : 15;

  // Internal links
  const internalScore = internalLinks.length >= 3 ? 100 : internalLinks.length >= 1 ? 60 : 20;

  // External links
  const externalScore = externalLinks.length >= 3 ? 100 : externalLinks.length >= 1 ? 60 : 20;

  // Image optimization
  const imageScore = imageSuggestions.length >= 3 ? 100 : imageSuggestions.length >= 1 ? 60 : 10;

  // Schema markup
  const schemaScore = schemaMarkup ? 100 : 0;

  // URL structure
  const urlScore = seoMetadata?.canonicalUrl ? 80 : 30;

  const overall = Math.round(
    titleScore * 0.15 + metaScore * 0.1 + keywordScore * 0.15 +
    headingScore * 0.1 + lengthScore * 0.1 + internalScore * 0.1 +
    externalScore * 0.05 + imageScore * 0.1 + schemaScore * 0.1 + urlScore * 0.05
  );

  return {
    overall,
    titleOptimization: titleScore,
    metaDescription: metaScore,
    keywordUsage: keywordScore,
    headingStructure: headingScore,
    contentLength: lengthScore,
    internalLinks: internalScore,
    externalLinks: externalScore,
    imageOptimization: imageScore,
    schemaMarkup: schemaScore,
    urlStructure: urlScore,
  };
}

export function calculateKeywordDensity(content: string, keyword: string): number {
  if (!keyword || !content) return 0;
  const words = content.toLowerCase().split(/\s+/);
  const kw = keyword.toLowerCase();
  const count = words.filter((_, i) => {
    const phrase = words.slice(i, i + kw.split(/\s+/).length).join(' ');
    return phrase === kw;
  }).length;
  return (count / words.length) * 100;
}

function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 2) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 60) return 'text-amber-600';
  return 'text-red-600';
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-amber-500';
  return 'bg-red-500';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Good';
  if (score >= 60) return 'Needs Work';
  return 'Poor';
}
