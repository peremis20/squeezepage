export const COLORS = {
  primary: '#6366F1',
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-100 text-amber-700 border-amber-200',
  Hard: 'bg-red-100 text-red-700 border-red-200',
};

export const TREND_COLORS: Record<string, string> = {
  Rising: 'text-emerald-600',
  Stable: 'text-blue-600',
  Declining: 'text-red-600',
};

export const INTENT_COLORS: Record<string, string> = {
  Informational: 'bg-blue-100 text-blue-700',
  Commercial: 'bg-purple-100 text-purple-700',
  Transactional: 'bg-green-100 text-green-700',
  Navigational: 'bg-orange-100 text-orange-700',
};

export const NICHE_SUGGESTIONS = [
  'AI Tools for Productivity',
  'Home Fitness Equipment',
  'Personal Finance for Beginners',
  'Sustainable Living Tips',
  'Remote Work Best Practices',
  'Healthy Meal Prep Ideas',
  'Digital Marketing Strategies',
  'Pet Care and Training',
  'Travel on a Budget',
  'DIY Home Improvement',
  'Mental Health and Wellness',
  'Cryptocurrency for Beginners',
];

export const BLOG_TEMPLATES = [
  { name: 'How-To Guide', icon: '📋', description: 'Step-by-step instructional content' },
  { name: 'Listicle', icon: '📝', description: 'Numbered list of items or tips' },
  { name: 'Comparison', icon: '⚖️', description: 'Side-by-side product/service comparison' },
  { name: 'Ultimate Guide', icon: '📚', description: 'Comprehensive resource on a topic' },
  { name: 'Review', icon: '⭐', description: 'In-depth product or service review' },
  { name: 'Case Study', icon: '🔍', description: 'Real-world example and analysis' },
];

export const CMS_OPTIONS = [
  { name: 'WordPress', icon: 'W', description: 'Export as WordPress XML' },
  { name: 'HTML', icon: '<>', description: 'Clean HTML with schema markup' },
  { name: 'Markdown', icon: 'MD', description: 'Markdown format for any CMS' },
  { name: 'JSON', icon: '{}', description: 'Structured JSON data' },
];
