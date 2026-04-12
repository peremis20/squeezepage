import React, { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Minus, Loader2, Sparkles, Target, DollarSign, ArrowRight, BarChart3 } from 'lucide-react';
import type { KeywordData, BlogPost } from '../types';
import { researchKeywords, analyzeSERP } from '../utils/gemini';
import { NICHE_SUGGESTIONS, DIFFICULTY_COLORS, TREND_COLORS, INTENT_COLORS } from '../constants';
import type { SERPCompetitor } from '../types';

interface KeywordResearchProps {
  post: BlogPost;
  onUpdate: (updates: Partial<BlogPost>) => void;
  onNext: () => void;
}

const KeywordResearch: React.FC<KeywordResearchProps> = ({ post, onUpdate, onNext }) => {
  const [niche, setNiche] = useState(post.niche || '');
  const [loading, setLoading] = useState(false);
  const [serpLoading, setSerpLoading] = useState(false);
  const [serpData, setSerpData] = useState<SERPCompetitor[]>([]);
  const [error, setError] = useState('');

  const handleResearch = async () => {
    if (!niche.trim()) return;
    setLoading(true);
    setError('');
    try {
      const keywords = await researchKeywords(niche.trim());
      onUpdate({ niche: niche.trim(), allKeywords: keywords, selectedKeyword: null });
    } catch (err: any) {
      setError(err.message || 'Failed to research keywords');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKeyword = (keyword: KeywordData) => {
    onUpdate({ selectedKeyword: keyword });
  };

  const handleAnalyzeSERP = async (keyword: string) => {
    setSerpLoading(true);
    try {
      const data = await analyzeSERP(keyword);
      setSerpData(data);
    } catch {
      // silent fail for SERP
    } finally {
      setSerpLoading(false);
    }
  };

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === 'Rising') return <TrendingUp className="w-4 h-4" />;
    if (trend === 'Declining') return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Search className="w-6 h-6 text-indigo-600" />
          Step 1: Keyword Research
        </h2>
        <p className="text-gray-500 mt-1">Find trending, easy-to-rank keywords in your niche</p>
      </div>

      {/* Search Input */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Enter your niche or topic
        </label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={niche}
              onChange={e => setNiche(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleResearch()}
              placeholder="e.g., AI Tools for Productivity, Home Fitness, Personal Finance..."
              className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 transition-shadow"
            />
          </div>
          <button
            onClick={handleResearch}
            disabled={loading || !niche.trim()}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Research Keywords
              </>
            )}
          </button>
        </div>

        {/* Niche Suggestions */}
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-500 mb-2">Popular niches:</p>
          <div className="flex flex-wrap gap-2">
            {NICHE_SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => setNiche(s)}
                className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      )}

      {/* Keywords Table */}
      {post.allKeywords.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              Keyword Results
              <span className="text-sm text-gray-400 font-normal">({post.allKeywords.length} found)</span>
            </h3>
            {post.selectedKeyword && (
              <span className="text-sm text-emerald-600 font-medium flex items-center gap-1">
                Selected: "{post.selectedKeyword.keyword}"
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-600">Keyword</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Volume</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Difficulty</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Trend</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">CPC</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Intent</th>
                  <th className="px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {post.allKeywords.map((kw, idx) => (
                  <tr
                    key={idx}
                    className={`hover:bg-gray-50 transition-colors ${
                      post.selectedKeyword?.keyword === kw.keyword ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-200' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">{kw.keyword}</td>
                    <td className="px-4 py-3 text-gray-700 flex items-center gap-1">
                      <BarChart3 className="w-3.5 h-3.5 text-gray-400" />
                      {kw.searchVolume}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${DIFFICULTY_COLORS[kw.difficulty] || ''}`}>
                        {kw.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 font-medium ${TREND_COLORS[kw.trend] || ''}`}>
                        <TrendIcon trend={kw.trend} />
                        {kw.trend}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                      {kw.cpc}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${INTENT_COLORS[kw.intent] || ''}`}>
                        {kw.intent}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSelectKeyword(kw)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            post.selectedKeyword?.keyword === kw.keyword
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-indigo-100 hover:text-indigo-700'
                          }`}
                        >
                          {post.selectedKeyword?.keyword === kw.keyword ? 'Selected' : 'Select'}
                        </button>
                        <button
                          onClick={() => handleAnalyzeSERP(kw.keyword)}
                          className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                          title="Analyze SERP"
                        >
                          SERP
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SERP Analysis */}
      {(serpLoading || serpData.length > 0) && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">SERP Competitor Analysis</h3>
          </div>
          {serpLoading ? (
            <div className="p-8 text-center text-gray-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing top-ranking pages...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-4 py-3 font-semibold text-gray-600">#</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Title</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Words</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Headings</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Images</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {serpData.map(comp => (
                    <tr key={comp.position} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-bold text-indigo-600">{comp.position}</td>
                      <td className="px-4 py-3 text-gray-900 font-medium">{comp.title}</td>
                      <td className="px-4 py-3 text-gray-700">{comp.wordCount}</td>
                      <td className="px-4 py-3 text-gray-700">{comp.headings}</td>
                      <td className="px-4 py-3 text-gray-700">{comp.images}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Continue Button */}
      {post.selectedKeyword && (
        <div className="flex justify-end">
          <button
            onClick={onNext}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors shadow-sm"
          >
            Continue to Title Generation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default KeywordResearch;
