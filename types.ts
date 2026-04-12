export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CREATE_BLOG = 'CREATE_BLOG',
  PREVIEW_BLOG = 'PREVIEW_BLOG',
  TOPIC_CLUSTERS = 'TOPIC_CLUSTERS',
}

export enum BlogStep {
  KEYWORD_RESEARCH = 1,
  TITLE_GENERATION = 2,
  BLOG_WRITING = 3,
  SEO_OPTIMIZATION = 4,
  EXPORT = 5,
}

export interface KeywordData {
  keyword: string;
  searchVolume: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  trend: 'Rising' | 'Stable' | 'Declining';
  cpc: string;
  intent: 'Informational' | 'Commercial' | 'Transactional' | 'Navigational';
}

export interface TitleSuggestion {
  title: string;
  score: number;
  type: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface ComparisonTable {
  headers: string[];
  rows: string[][];
}

export interface InternalLink {
  anchorText: string;
  url: string;
  context: string;
}

export interface ExternalLink {
  anchorText: string;
  url: string;
  source: string;
  type: 'Expert' | 'Study' | 'Reference' | 'Tool';
}

export interface SEOMetadata {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogType: string;
  canonicalUrl: string;
  focusKeyword: string;
  secondaryKeywords: string[];
}

export interface SchemaMarkup {
  articleSchema: object;
  faqSchema: object | null;
  howToSchema: object | null;
  breadcrumbSchema: object;
}

export interface ReadabilityScore {
  overall: number;
  fleschKincaid: number;
  keywordDensity: number;
  headingStructure: number;
  paragraphLength: number;
  sentenceLength: number;
  passiveVoice: number;
  transitionWords: number;
}

export interface SEOScore {
  overall: number;
  titleOptimization: number;
  metaDescription: number;
  keywordUsage: number;
  headingStructure: number;
  contentLength: number;
  internalLinks: number;
  externalLinks: number;
  imageOptimization: number;
  schemaMarkup: number;
  urlStructure: number;
}

export interface ImageSuggestion {
  altText: string;
  placement: string;
  description: string;
  suggestedPrompt: string;
}

export interface BlogPost {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'optimized' | 'published';
  // Step 1
  niche: string;
  selectedKeyword: KeywordData | null;
  allKeywords: KeywordData[];
  // Step 2
  selectedTitle: string;
  titleSuggestions: TitleSuggestion[];
  // Step 3
  content: string;
  htmlContent: string;
  faqs: FAQItem[];
  comparisonTables: ComparisonTable[];
  internalLinks: InternalLink[];
  externalLinks: ExternalLink[];
  imageSuggestions: ImageSuggestion[];
  // Step 4
  seoMetadata: SEOMetadata | null;
  schemaMarkup: SchemaMarkup | null;
  readabilityScore: ReadabilityScore | null;
  seoScore: SEOScore | null;
  // Clustering
  topicCluster: string;
  pillarContent: boolean;
}

export interface TopicCluster {
  id: string;
  name: string;
  pillarPostId: string | null;
  postIds: string[];
  keywords: string[];
}

export interface SERPCompetitor {
  position: number;
  title: string;
  url: string;
  wordCount: string;
  headings: number;
  images: number;
}

export function createEmptyBlogPost(): BlogPost {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'draft',
    niche: '',
    selectedKeyword: null,
    allKeywords: [],
    selectedTitle: '',
    titleSuggestions: [],
    content: '',
    htmlContent: '',
    faqs: [],
    comparisonTables: [],
    internalLinks: [],
    externalLinks: [],
    imageSuggestions: [],
    seoMetadata: null,
    schemaMarkup: null,
    readabilityScore: null,
    seoScore: null,
    topicCluster: '',
    pillarContent: false,
  };
}
