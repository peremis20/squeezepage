import React, { useState, useEffect } from 'react';
import {
  BarChart3, Loader2, ArrowRight, ArrowLeft, Sparkles, RefreshCw,
  Check, AlertTriangle, X, Eye, Shield, Type, FileText, Link2,
  ImageIcon, Code2, Globe, BookOpen, Zap
} from 'lucide-react';
import type { BlogPost } from '../types';
import { analyzeReadability, analyzeSEO, getScoreColor, getScoreBgColor, getScoreLabel } from '../utils/seo';
import { generateSchemaMarkup } from '../utils/schema';
import { generateSEOMetadata, checkOriginality } from '../utils/gemini';

interface SEOOptimizerProps {
  post: BlogPost;
  onUpdate: (updates: Partial<BlogPost>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const SEOOptimizer: React.FC<SEOOptimizerProps> = ({ post, onUpdate, onNext, onPrev }) => {
  const [loading, setLoading] = useState(false);
  const [originalityLoading, setOriginalityLoading] = useState(false);
  const [originality, setOriginality] = useState<{ score: number; flags: string[]; suggestions: string[] } | null>(null);
  const [activeSection, setActiveSection] = useState<'seo' | 'readability' | 'metadata' | 'schema' | 'originality'>('seo');

  useEffect(() => {
    if (post.content && !post.seoScore) {
      runFullAnalysis();
    }
  }, []);

  const runFullAnalysis = async () => {
    setLoading(true);
    try {
      // Run local analysis
      const readabilityScore = analyzeReadability(post.content);

      // Generate schema markup
      const schemaMarkup = generateSchemaMarkup(post);

      // Generate SEO metadata via AI
      const seoMetadata = await generateSEOMetadata(
        post.selectedTitle,
        post.selectedKeyword?.keyword || '',
        post.content
      );

      const updatedPost = { ...post, readabilityScore, schemaMarkup, seoMetadata };
      const seoScore = analyzeSEO(updatedPost as BlogPost);

      onUpdate({
        readabilityScore,
        schemaMarkup,
        seoMetadata,
        seoScore,
        status: 'optimized',
      });
    } catch (err) {
      console.error('SEO analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOriginalityCheck = async () => {
    setOriginalityLoading(true);
    try {
      const result = await checkOriginality(post.content);
      setOriginality(result);
    } catch (err) {
      console.error('Originality check error:', err);
    } finally {
      setOriginalityLoading(false);
    }
  };

  const ScoreCircle = ({ score, size = 'lg' }: { score: number; size?: 'sm' | 'lg' }) => {
    const circumference = 2 * Math.PI * (size === 'lg' ? 54 : 30);
    const offset = circumference - (score / 100) * circumference;
    const r = size === 'lg' ? 54 : 30;
    const viewBox = size === 'lg' ? '0 0 120 120' : '0 0 70 70';
    const cx = size === 'lg' ? 60 : 35;
    const textSize = size === 'lg' ? 'text-2xl' : 'text-sm';

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg className={size === 'lg' ? 'w-28 h-28' : 'w-16 h-16'} viewBox={viewBox}>
          <circle cx={cx} cy={cx} r={r} fill="none" stroke="#e5e7eb" strokeWidth={size === 'lg' ? 8 : 5} />
          <circle
            cx={cx} cy={cx} r={r} fill="none"
            stroke={score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'}
            strokeWidth={size === 'lg' ? 8 : 5}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cx})`}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className={`absolute ${textSize} font-bold ${getScoreColor(score)}`}>{score}</div>
      </div>
    );
  };

  const ScoreBar: React.FC<{ label: string; score: number; icon: any }> = ({ label, score, icon: Icon }) => (
    <div className="flex items-center gap-3 py-2">
      <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
      <span className="text-sm text-gray-700 w-36 flex-shrink-0">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${getScoreBgColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`text-sm font-semibold w-10 text-right ${getScoreColor(score)}`}>{score}</span>
    </div>
  );

  const seoItems = post.seoScore ? [
    { label: 'Title Optimization', score: post.seoScore.titleOptimization, icon: Type },
    { label: 'Meta Description', score: post.seoScore.metaDescription, icon: FileText },
    { label: 'Keyword Usage', score: post.seoScore.keywordUsage, icon: Zap },
    { label: 'Heading Structure', score: post.seoScore.headingStructure, icon: BookOpen },
    { label: 'Content Length', score: post.seoScore.contentLength, icon: FileText },
    { label: 'Internal Links', score: post.seoScore.internalLinks, icon: Link2 },
    { label: 'External Links', score: post.seoScore.externalLinks, icon: Globe },
    { label: 'Image Optimization', score: post.seoScore.imageOptimization, icon: ImageIcon },
    { label: 'Schema Markup', score: post.seoScore.schemaMarkup, icon: Code2 },
    { label: 'URL Structure', score: post.seoScore.urlStructure, icon: Globe },
  ] : [];

  const readabilityItems = post.readabilityScore ? [
    { label: 'Flesch-Kincaid', score: post.readabilityScore.fleschKincaid, icon: Eye },
    { label: 'Heading Structure', score: post.readabilityScore.headingStructure, icon: BookOpen },
    { label: 'Paragraph Length', score: post.readabilityScore.paragraphLength, icon: FileText },
    { label: 'Sentence Length', score: post.readabilityScore.sentenceLength, icon: Type },
    { label: 'Passive Voice', score: post.readabilityScore.passiveVoice, icon: AlertTriangle },
    { label: 'Transition Words', score: post.readabilityScore.transitionWords, icon: Sparkles },
  ] : [];

  const sections = [
    { id: 'seo' as const, label: 'SEO Score', icon: BarChart3 },
    { id: 'readability' as const, label: 'Readability', icon: Eye },
    { id: 'metadata' as const, label: 'Metadata', icon: Code2 },
    { id: 'schema' as const, label: 'Schema', icon: Code2 },
    { id: 'originality' as const, label: 'Originality', icon: Shield },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
            Step 4: SEO Optimization
          </h2>
          <p className="text-gray-500 mt-1">Analyze and optimize your blog post for search engines</p>
        </div>
        <button
          onClick={runFullAnalysis}
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {loading ? 'Analyzing...' : 'Re-Analyze'}
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-xl border border-gray-200 p-16 shadow-sm text-center mb-6">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Running SEO Analysis</p>
          <p className="text-gray-400 text-sm mt-1">Generating metadata, schema markup, and scoring content...</p>
        </div>
      )}

      {!loading && post.seoScore && (
        <>
          {/* Overall Scores */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm text-center">
              <ScoreCircle score={post.seoScore.overall} />
              <div className="mt-3 text-sm font-semibold text-gray-900">SEO Score</div>
              <div className={`text-xs ${getScoreColor(post.seoScore.overall)}`}>{getScoreLabel(post.seoScore.overall)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm text-center">
              <ScoreCircle score={post.readabilityScore?.overall || 0} />
              <div className="mt-3 text-sm font-semibold text-gray-900">Readability</div>
              <div className={`text-xs ${getScoreColor(post.readabilityScore?.overall || 0)}`}>
                {getScoreLabel(post.readabilityScore?.overall || 0)}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm text-center">
              <ScoreCircle score={originality?.score || 0} />
              <div className="mt-3 text-sm font-semibold text-gray-900">Originality</div>
              {originality ? (
                <div className={`text-xs ${getScoreColor(originality.score)}`}>{getScoreLabel(originality.score)}</div>
              ) : (
                <button
                  onClick={handleOriginalityCheck}
                  disabled={originalityLoading}
                  className="text-xs text-indigo-600 hover:underline mt-1"
                >
                  {originalityLoading ? 'Checking...' : 'Run Check'}
                </button>
              )}
            </div>
          </div>

          {/* Section Tabs */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
            <div className="border-b border-gray-200 px-4 flex gap-1 overflow-x-auto">
              {sections.map(s => (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeSection === s.id
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <s.icon className="w-4 h-4" />
                  {s.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* SEO Score Details */}
              {activeSection === 'seo' && (
                <div className="space-y-1">
                  {seoItems.map(item => (
                    <ScoreBar key={item.label} label={item.label} score={item.score} icon={item.icon} />
                  ))}
                </div>
              )}

              {/* Readability Details */}
              {activeSection === 'readability' && (
                <div className="space-y-1">
                  {readabilityItems.map(item => (
                    <ScoreBar key={item.label} label={item.label} score={item.score} icon={item.icon} />
                  ))}
                </div>
              )}

              {/* Metadata */}
              {activeSection === 'metadata' && post.seoMetadata && (
                <div className="space-y-4">
                  {[
                    { label: 'Meta Title', value: post.seoMetadata.metaTitle, max: 60 },
                    { label: 'Meta Description', value: post.seoMetadata.metaDescription, max: 160 },
                    { label: 'OG Title', value: post.seoMetadata.ogTitle, max: 60 },
                    { label: 'OG Description', value: post.seoMetadata.ogDescription, max: 160 },
                    { label: 'Canonical URL', value: post.seoMetadata.canonicalUrl },
                    { label: 'Focus Keyword', value: post.seoMetadata.focusKeyword },
                  ].map(({ label, value, max }) => (
                    <div key={label}>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm font-medium text-gray-700">{label}</label>
                        {max && (
                          <span className={`text-xs ${(value?.length || 0) <= max ? 'text-emerald-600' : 'text-red-600'}`}>
                            {value?.length || 0}/{max}
                          </span>
                        )}
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-800 border border-gray-200">
                        {value || 'Not generated'}
                      </div>
                    </div>
                  ))}
                  {post.seoMetadata.secondaryKeywords?.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-700 block mb-1">Secondary Keywords</label>
                      <div className="flex flex-wrap gap-2">
                        {post.seoMetadata.secondaryKeywords.map((kw, i) => (
                          <span key={i} className="text-xs px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-700">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Schema Markup */}
              {activeSection === 'schema' && post.schemaMarkup && (
                <div className="space-y-4">
                  {[
                    { label: 'Article Schema', data: post.schemaMarkup.articleSchema },
                    { label: 'FAQ Schema', data: post.schemaMarkup.faqSchema },
                    { label: 'HowTo Schema', data: post.schemaMarkup.howToSchema },
                    { label: 'Breadcrumb Schema', data: post.schemaMarkup.breadcrumbSchema },
                  ].filter(s => s.data).map(({ label, data }) => (
                    <div key={label}>
                      <div className="flex items-center gap-2 mb-2">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-medium text-gray-900">{label}</span>
                      </div>
                      <pre className="bg-gray-50 rounded-lg p-4 text-xs text-gray-700 overflow-x-auto max-h-64 border border-gray-200">
                        {JSON.stringify(data, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              )}

              {/* Originality */}
              {activeSection === 'originality' && (
                <div>
                  {!originality ? (
                    <div className="text-center py-8">
                      <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 mb-4">Check your content for originality and duplicate content issues</p>
                      <button
                        onClick={handleOriginalityCheck}
                        disabled={originalityLoading}
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium inline-flex items-center gap-2"
                      >
                        {originalityLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                        {originalityLoading ? 'Checking...' : 'Run Originality Check'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <ScoreCircle score={originality.score} size="sm" />
                        <div>
                          <div className="font-semibold text-gray-900">Originality Score</div>
                          <div className={`text-sm ${getScoreColor(originality.score)}`}>
                            {getScoreLabel(originality.score)}
                          </div>
                        </div>
                      </div>
                      {originality.flags.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Issues Found</h4>
                          <div className="space-y-1.5">
                            {originality.flags.map((flag, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-amber-700 bg-amber-50 p-2 rounded">
                                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                {flag}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {originality.suggestions.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Suggestions</h4>
                          <div className="space-y-1.5">
                            {originality.suggestions.map((sug, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-emerald-700 bg-emerald-50 p-2 rounded">
                                <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                {sug}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Writing
        </button>
        {post.seoScore && (
          <button
            onClick={onNext}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            Continue to Export
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SEOOptimizer;
